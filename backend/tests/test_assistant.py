import io
import json
from urllib.error import URLError

from fastapi.testclient import TestClient

from backend.app import assistant
from backend.app.main import create_app


def _gemini_response(reply, product_ids):
    text = json.dumps({"reply": reply, "product_ids": product_ids})
    payload = {"candidates": [{"content": {"parts": [{"text": text}]}}]}
    return io.BytesIO(json.dumps(payload).encode())


def test_catalog_chat_works_offline_and_uses_current_stock(tmp_path, monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    with TestClient(create_app(tmp_path / "shop.sqlite")) as client:
        reply = client.post("/api/chat", json={"message": "Điện thoại dưới 10 triệu"}).json()
        assert reply["source"] == "catalog"
        assert "Google Pixel 6" in reply["reply"]
        assert "iPhone 13 Pro" not in reply["reply"]

        assert client.delete("/api/products/d01").status_code == 204
        unavailable = client.post("/api/chat", json={"message": "Laptop còn hàng?"}).json()["reply"]
        assert "MacBook Air M1" not in unavailable
        assert "ThinkPad T14" in unavailable
        assert client.post("/api/chat", json={"message": " "}).status_code == 422


def test_local_assistant_greets_and_uses_recent_product_context(tmp_path, monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    with TestClient(create_app(tmp_path / "shop.sqlite")) as client:
        hello = client.post("/api/chat", json={"message": "Xin chào!"}).json()
        assert hello["reply"].startswith("Chào bạn!")
        question = "Điện thoại dưới 10 triệu"
        first = client.post("/api/chat", json={"message": question}).json()
        follow_up = client.post("/api/chat", json={
            "message": "Còn hàng không?",
            "history": [{"question": question, "reply": first["reply"]}],
        }).json()
        assert "Google Pixel 6" in follow_up["reply"]
        assert "iPhone 13 Pro" not in follow_up["reply"]


def test_assistant_answers_shop_questions_and_suggests_other_models(tmp_path, monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    with TestClient(create_app(tmp_path / "shop.sqlite")) as client:
        def ask(message, history=None):
            return client.post("/api/chat", json={"message": message, "history": history or []}).json()["reply"]

        assert "shop mình tên là take ownership" in ask("shop tên gì").lower()
        assert "laptop, điện thoại, máy tính bảng và phụ kiện tân trang" in ask("shop bán về gì")
        assert "30.000 ₫" in ask("Phí ship bao nhiêu?")
        assert "500.000 ₫" in ask("Có freeship không?")

        question = "MacBook Air M1 còn hàng không?"
        first_reply = ask(question)
        other = ask("còn loại khác không", [{"question": question, "reply": first_reply}])
        assert "Lenovo ThinkPad T14" in other
        assert "MacBook Air M1" not in other
        assert "Dell XPS 13" not in other

        question = "Laptop còn hàng không?"
        all_laptops = ask(question)
        assert "chưa có thêm mẫu" in ask("còn loại khác không", [{"question": question, "reply": all_laptops}])


def test_gemini_is_called_server_side_and_failure_falls_back(tmp_path, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setenv("GEMINI_MODEL", "test-model")

    def fake_gemini(request, timeout):
        assert request.full_url == f"{assistant.GEMINI_MODELS_URL}/test-model:generateContent"
        assert request.get_header("X-goog-api-key") == "test-key"
        payload = json.loads(request.data)
        assert payload["generationConfig"]["responseMimeType"] == "application/json"
        contents = json.loads(payload["contents"][0]["parts"][0]["text"])
        catalog = contents["catalog"]
        assert set(catalog[0]) == {"id", "name", "category", "grade", "battery", "price", "stock"}
        assert all(p["category"] == "Laptop" for p in catalog)
        assert contents["history"] == ["Mình đang tìm laptop để học"]
        return _gemini_response("Nếu ưu tiên sức khỏe pin khi đi học, bạn có thể cân nhắc mẫu này.", ["d01", "unknown"])

    monkeypatch.setattr(assistant, "urlopen", fake_gemini)
    with TestClient(create_app(tmp_path / "shop.sqlite")) as client:
        request = {
            "message": "Mẫu nào phù hợp để học?",
            "history": [{"question": "Mình đang tìm laptop để học", "reply": "Bạn ưu tiên pin hay mức giá?"}],
        }
        result = client.post("/api/chat", json=request).json()
        assert result["source"] == "gemini"
        assert result["reply"].startswith("Nếu ưu tiên sức khỏe pin khi đi học")
        assert "14.900.000 ₫" in result["reply"]
        assert "unknown" not in result["reply"]

        def unavailable(*args, **kwargs):
            raise URLError("provider down")

        monkeypatch.setattr(assistant, "urlopen", unavailable)
        result = client.post("/api/chat", json=request).json()
        assert result["source"] == "catalog"
        assert "14.900.000 ₫" in result["reply"]


def test_configured_gemini_handles_regular_chat_messages(tmp_path, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    prompts = []

    def fake_gemini(request, timeout):
        contents = json.loads(json.loads(request.data)["contents"][0]["parts"][0]["text"])
        prompts.append(contents)
        ids = [product["id"] for product in contents["catalog"]]
        return _gemini_response("Mình có thể giúp bạn nhé.", ids)

    monkeypatch.setattr(assistant, "urlopen", fake_gemini)
    with TestClient(create_app(tmp_path / "shop.sqlite")) as client:
        questions = ["Xin chào!", "shop tên gì", "shop bán về gì", "MacBook Air M1 còn hàng không?"]
        for message in questions:
            result = client.post("/api/chat", json={"message": message}).json()
            assert result["source"] == "gemini"

        assert [prompt["question"] for prompt in prompts] == questions
        assert "Take Ownership" in prompts[1]["shop_context"]
        assert "máy tính bảng" in prompts[2]["shop_context"]
        assert len(prompts[3]["catalog"]) == 1
        assert "Còn 4 sản phẩm" in result["reply"]


def test_off_topic_messages_never_call_gemini(tmp_path, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")

    def must_not_call(*args, **kwargs):
        raise AssertionError("Off-topic messages should not reach Gemini")

    monkeypatch.setattr(assistant, "urlopen", must_not_call)
    with TestClient(create_app(tmp_path / "shop.sqlite")) as client:
        history = [{"question": "Tư vấn laptop", "reply": "Mình có hai mẫu đang còn hàng."}]
        for message in ("Ai vô địch World Cup?", "Gợi ý laptop và kể chuyện ma", "Giá vàng hôm nay"):
            result = client.post("/api/chat", json={"message": message, "history": history}).json()
            assert result == {"source": "catalog", "reply": assistant.SCOPE_REPLY}

        monkeypatch.delenv("GEMINI_API_KEY")
        compare = client.post("/api/chat", json={"message": "So sánh MacBook Air M1 và ThinkPad"}).json()["reply"]
        assert "MacBook Air M1" in compare and "Lenovo ThinkPad T14" in compare
