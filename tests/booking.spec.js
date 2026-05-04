import { test } from '@playwright/test';
import { LoginPage } from '../Ecom/LoginPage';
import { BookingPage } from '../Ecom/BookingPage';

test('Book A Packet - Print', async ({ page }) => {

  const loginPage   = new LoginPage(page);
  const bookingPage = new BookingPage(page);

  // Step 1: Login
  await loginPage.login('999888', '12345678');

  // Step 2: Fill booking form
  await bookingPage.fillBookingForm({
    weight:     '250',
    originCity: 'karachi',
    name:       'test',
    phone:      '03214789654',
    address:    'test',
    destCity:   'lahore',
    comments:   'test',
    amount:     '100',
  });

  // Step 3: Submit form
  await page.getByRole('button', { name: 'Submit' }).click();

  // Step 4: Confirm dialog Submit
  await page.getByRole('button', { name: 'Submit' }).click();

  // Step 5: Register popup listener BEFORE clicking Print
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Print' }).click();

  // Step 6: Wait for slip popup to open
  const slipPage = await popupPromise;
  await slipPage.waitForLoadState('domcontentloaded');

  // Step 7: Wait to see the slip
  await slipPage.waitForTimeout(3000);

});