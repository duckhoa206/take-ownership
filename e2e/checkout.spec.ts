import { expect, test } from '@playwright/test';

test('places an order and keeps the updated stock and order after reloading', async ({ page, request }) => {
  const browserErrors: string[] = [];
  page.on('pageerror', (error) => browserErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text());
  });

  // The checkout is tested offline. External fonts are optional for the shop.
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ contentType: 'text/css', body: '' }),
  );

  const initialOrders = await request.get('/api/orders');
  expect(initialOrders.ok()).toBe(true);
  expect(await initialOrders.json()).toEqual([]);

  await page.goto('/');
  const catalog = page.locator('#all-products');
  await expect(catalog.getByRole('button', { name: /^Xem chi tiết/ })).toHaveCount(10);
  const chargerCard = catalog.getByRole('article').filter({ hasText: 'Sạc USB-C 20 W' });
  await expect(chargerCard).toContainText('Còn 30 sản phẩm');
  await chargerCard.getByRole('button', { name: 'Xem chi tiết Sạc USB-C 20 W' }).click();

  const details = page.getByRole('dialog', { name: 'Sạc USB-C 20 W' });
  await details.getByRole('button', { name: 'Thêm vào giỏ hàng' }).click();
  await expect(details).toBeHidden();

  await page.getByRole('button', { name: 'Mở giỏ hàng, 1 món' }).click();
  const cart = page.getByRole('dialog', { name: 'Giỏ hàng' });
  await cart.getByRole('button', { name: 'Tăng số lượng' }).click();
  await expect(cart.getByText('410.000 ₫', { exact: true })).toBeVisible();
  await cart.getByRole('button', { name: 'Tiến hành đặt hàng' }).click();

  const checkout = page.getByRole('dialog', { name: 'Đặt hàng' });
  const customerName = 'Nguyễn An Kiểm Thử';
  await checkout.getByLabel('Họ và tên').fill(customerName);
  await checkout.getByLabel('Số điện thoại').fill('0901234567');
  await checkout.getByLabel('Email').fill('nguyen.an@example.test');
  await checkout.getByLabel('Địa chỉ giao hàng').fill('12 Đường Kiểm Thử, TP. Hồ Chí Minh');

  const placed = page.waitForResponse((response) =>
    response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/orders',
  );
  await checkout.getByRole('button', { name: 'Xác nhận đặt hàng' }).click();
  const result = await placed;
  expect(result.ok()).toBe(true);
  const { order } = await result.json();
  expect(order).toMatchObject({
    code: expect.any(String),
    subtotal: 380_000,
    shippingFee: 30_000,
    total: 410_000,
    status: 'New',
  });
  await expect(checkout.getByText(order.code, { exact: true })).toBeVisible();
  await expect(checkout.getByText('410.000 ₫', { exact: true })).toBeVisible();

  await page.reload();
  await expect(chargerCard).toContainText('Còn 28 sản phẩm');
  await page.getByRole('button', { name: 'Quản trị', exact: true }).click();
  await page.getByRole('button', { name: /^Đơn hàng/ }).click();

  const newestOrder = page.getByRole('row').nth(1);
  await expect(newestOrder).toContainText(order.code);
  await expect(newestOrder).toContainText(customerName);
  await expect(newestOrder).toContainText('410.000 ₫');
  await expect(newestOrder).toContainText('Mới đặt');
  expect(browserErrors).toEqual([]);
});
