import { expect, test } from '@playwright/test';

test('keeps a cart across reload, then places, tracks, and cancels its order', async ({ page, request }) => {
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
  const sort = catalog.getByLabel('Sắp xếp');
  const cards = catalog.getByRole('article');
  await sort.selectOption('price-asc');
  await expect(cards.first()).toContainText('Sạc USB-C 20 W');
  await sort.selectOption('battery-desc');
  await expect(cards.first()).toContainText('iPad 10.2 inch thế hệ 9');
  await expect(cards.last()).toContainText('AirPods Pro thế hệ 2');
  await sort.selectOption('default');
  const chargerCard = catalog.getByRole('article').filter({ hasText: 'Sạc USB-C 20 W' });
  await expect(chargerCard).toContainText('Còn 30 sản phẩm');
  await chargerCard.getByRole('button', { name: 'Xem chi tiết Sạc USB-C 20 W' }).click();

  const details = page.getByRole('dialog', { name: 'Sạc USB-C 20 W' });
  await details.getByRole('button', { name: 'Thêm vào giỏ hàng' }).click();
  await expect(details).toBeHidden();

  await page.getByRole('button', { name: 'Mở giỏ hàng, 1 món' }).click();
  const cart = page.getByRole('dialog', { name: 'Giỏ hàng' });
  await cart.getByRole('button', { name: 'Tăng số lượng' }).click();
  await expect(page.getByRole('button', { name: 'Mở giỏ hàng, 2 món' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Mở giỏ hàng, 2 món' }).click();
  await expect(cart.getByText('410.000 ₫', { exact: true })).toBeVisible();
  await cart.getByRole('button', { name: 'Tiến hành đặt hàng' }).click();

  const checkout = page.getByRole('dialog', { name: 'Đặt hàng' });
  const customerName = 'Nguyễn An Kiểm Thử';
  const phone = '0901234567';
  const submit = checkout.getByRole('button', { name: 'Xác nhận đặt hàng' });
  await checkout.getByLabel('Họ và tên').fill(customerName);
  await checkout.getByLabel('Số điện thoại').fill('1901234567');
  await checkout.getByLabel('Email').fill('nguyen.an@example');
  await checkout.getByLabel('Địa chỉ giao hàng').fill('12 Đường Kiểm Thử, TP. Hồ Chí Minh');
  await submit.click();
  await expect(checkout.getByRole('alert')).toContainText('bắt đầu bằng 0');
  await checkout.getByLabel('Số điện thoại').fill(phone);
  await submit.click();
  await expect(checkout.getByRole('alert')).toContainText('email hợp lệ');
  await checkout.getByLabel('Email').fill('nguyen.an@example.test');

  const placed = page.waitForResponse((response) =>
    response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/orders',
  );
  await submit.click();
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
  await expect(page.getByRole('button', { name: 'Mở giỏ hàng, 0 món' })).toBeVisible();
  await expect(chargerCard).toContainText('Còn 28 sản phẩm');
  const lookup = page.getByRole('region', { name: 'Tra cứu đơn hàng' });
  await lookup.getByLabel('Số điện thoại đã dùng khi đặt hàng').fill(phone);
  await lookup.getByRole('button', { name: 'Tra cứu', exact: true }).click();
  const foundOrder = lookup.getByRole('listitem').filter({ hasText: order.code });
  await expect(foundOrder).toContainText('Mới đặt');

  await page.getByRole('button', { name: 'Quản trị', exact: true }).click();
  await page.getByRole('button', { name: 'Tổng quan', exact: true }).click();
  const overview = page.getByRole('region', { name: 'Tổng quan' });
  await expect(overview.getByText('410.000 ₫', { exact: true })).toBeVisible();
  await expect(overview.getByRole('listitem').filter({ hasText: 'Dell XPS 13' })).toContainText('Hết hàng');
  await expect(overview.getByRole('listitem').filter({ hasText: 'iPhone 13 Pro' })).toContainText('Còn 3 sản phẩm');
  await page.getByRole('button', { name: /^Đơn hàng/ }).click();

  const newestOrder = page.getByRole('row').nth(1);
  await expect(newestOrder).toContainText(order.code);
  await expect(newestOrder).toContainText(customerName);
  await expect(newestOrder).toContainText('410.000 ₫');
  const status = newestOrder.getByRole('combobox', { name: `Trạng thái ${order.code}` });
  await expect(status).toHaveValue('Mới đặt');
  const cancelled = page.waitForResponse((response) => response.request().method() === 'PATCH');
  await status.selectOption('Đã hủy');
  const cancellation = await cancelled;
  expect(cancellation.ok()).toBe(true);
  await expect(status).toBeEnabled();
  await expect(status).toHaveValue('Đã hủy');
  await page.getByRole('button', { name: 'Tổng quan', exact: true }).click();
  await expect(overview.getByText('0 ₫', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Về cửa hàng', exact: true }).click();
  await expect(chargerCard).toContainText('Còn 30 sản phẩm');

  await page.getByRole('button', { name: 'Quản trị', exact: true }).click();
  const deleteCharger = page.getByRole('button', { name: 'Xóa sản phẩm Sạc USB-C 20 W' });
  page.once('dialog', (dialog) => dialog.dismiss());
  await deleteCharger.click();
  await expect(deleteCharger).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await deleteCharger.click();
  await expect(deleteCharger).toHaveCount(0);
  await page.getByRole('button', { name: /^Đơn hàng/ }).click();
  await expect(newestOrder).toContainText('Sạc USB-C 20 W');
  await page.getByRole('button', { name: 'Về cửa hàng', exact: true }).click();
  await expect(chargerCard).toHaveCount(0);
  await lookup.getByLabel('Số điện thoại đã dùng khi đặt hàng').fill(phone);
  await lookup.getByRole('button', { name: 'Tra cứu', exact: true }).click();
  await expect(foundOrder).toContainText('Đã hủy');
  expect(browserErrors).toEqual([]);
});
