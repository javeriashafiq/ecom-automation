export class BookingPage {
  constructor(page) {
    this.page = page;
  }

  async waitForLoader() {
    await this.page.waitForFunction(() => {
      const loader = document.querySelector('#leopard_loader');
      return !loader || getComputedStyle(loader).display === 'none' || loader.style.display === 'none';
    }, { timeout: 15000 }).catch(() => {});
    await this.page.waitForTimeout(500);
  }

  async navigate() {
    await this.page.getByText('Manage Booking').click();
    await this.page.getByRole('link', { name: 'Book A Packet' }).click();
    await this.page.waitForURL('**/booking/create', { timeout: 10000 });
    await this.waitForLoader();
  }

  async enterWeight(weight) {
    await this.page.locator('#booked_packet_weight').fill(weight);
  }

  async selectOriginCity(city) {
    await this.page.locator('#select2-origin_city-container').click();
    await this.page.waitForSelector('input[type="search"]', { timeout: 5000 });
    await this.page.locator('input[type="search"]').fill(city);
    await this.page.getByRole('treeitem', { name: 'Karachi' }).click();
  }

  async enterConsigneeName(name) {
    await this.page.getByRole('textbox', { name: 'Consignee Name * Payment Type' }).fill(name);
  }

  async enterConsigneePhone(phone) {
    await this.page.locator('#consignee_phone').fill(phone);
  }

  async enterConsigneeAddress(address) {
    await this.page.getByRole('textbox', { name: 'Consignee Address *' }).fill(address);
  }

  async selectDestinationCity(city) {
    await this.page.locator('#select2-destination_city-container').click();
    await this.page.waitForSelector('input[type="search"]', { timeout: 5000 });
    await this.page.locator('input[type="search"]').fill(city);
    await this.page.getByRole('treeitem', { name: 'Lahore' }).click();
  }

  async enterComments(comments) {
    await this.page.locator('#booked_packet_comments, [placeholder*="Special"], [placeholder*="special"]').first().fill(comments);
  }

  async enterCollectAmount(amount) {
    await this.page.locator('#booked_packet_collect_amount').fill(amount);
  }

  async submitAndCancel() {
    await this.page.getByRole('button', { name: 'Submit' }).click();
    const dialog = this.page.locator('dialog, .swal2-popup, [role="dialog"]').last();
    await dialog.waitFor({ state: 'visible', timeout: 8000 });
    await this.page.getByRole('button', { name: 'Cancel' }).last().click();
  }

  async submitAndConfirm() {
    // First Submit — form
    await this.page.getByRole('button', { name: 'Submit' }).click();
    // Second Submit — confirmation dialog
    await this.page.getByRole('button', { name: 'Submit' }).click();
  }

  async printLabel() {
    const popupPromise = this.page.waitForEvent('popup');
    await this.page.getByRole('button', { name: 'Print' }).click();
    const popup = await popupPromise;
    await popup.waitForLoadState();
    return popup;
  }

  async fillBookingForm({ weight, originCity, name, phone, address, destCity, comments, amount }) {
    await this.navigate();
    await this.enterWeight(weight);
    await this.selectOriginCity(originCity);
    await this.enterConsigneeName(name);
    await this.enterConsigneePhone(phone);
    await this.enterConsigneeAddress(address);
    await this.selectDestinationCity(destCity);
    await this.enterComments(comments);
    await this.enterCollectAmount(amount);
  }
}