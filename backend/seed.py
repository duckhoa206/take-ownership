from .app.database import make_engine, reset_database


def main() -> None:
    engine = make_engine()
    try:
        reset_database(engine)
    finally:
        engine.dispose()
    print("Đã khôi phục dữ liệu mẫu và xóa đơn hàng.")


if __name__ == "__main__":
    main()
