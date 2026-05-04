export class LoginPage {
  constructor(page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto('https://ecomstaging.leopardscourier.com/login');
  }

  async clickEcomLogin() {
    await this.page.getByText('Ecom Login', { exact: true }).click();
  }

  async enterUserId(userId) {
    await this.page.getByRole('textbox', { name: 'User Id' }).fill(userId);
  }

  async enterPassword(password) {
    await this.page.getByRole('textbox', { name: 'Your password...' }).fill(password);
  }

  async clickLogin() {
    await this.page.getByRole('button', { name: 'Login' }).click();
  }

  async waitForLoadersToHide() {
    await this.page.waitForFunction(() => {
      const loader1 = document.querySelector('#leopard_loader');
      const loader2 = document.querySelector('#globalLoader .loader-backdrop');
      const l1Hidden = !loader1 || loader1.style.display === 'none' || !loader1.offsetParent;
      const l2Hidden = !loader2 || loader2.style.display === 'none' || !loader2.offsetParent;
      return l1Hidden && l2Hidden;
    }, { timeout: 15000 }).catch(() => {});
  }

  async closeModalById(modalId) {
    const modal = this.page.locator(`#${modalId}`);
    try {
      await modal.waitFor({ state: 'visible', timeout: 5000 });
      await modal.locator('button[data-dismiss="modal"], button.btn-close, button:has-text("×")').first().click();
      await modal.waitFor({ state: 'hidden', timeout: 5000 });
      await this.page.waitForTimeout(300);
    } catch (e) {
      // Modal not found or already closed
    }
  }

  async closeAllModals() {
    // Close all known modals in order
    await this.closeModalById('nTNCNICModal');   // NTN/CNIC modal
    await this.closeModalById('pictureModal');    // Banking/Picture modal
    
    // Close any remaining unexpected modals
    for (let i = 0; i < 5; i++) {
      const anyModal = this.page.locator('.modal.show');
      const isVisible = await anyModal.first().isVisible().catch(() => false);
      if (!isVisible) break;
      
      const closeBtn = anyModal.first().locator('button[data-dismiss="modal"], button.btn-close, button:has-text("×")').first();
      const btnVisible = await closeBtn.isVisible().catch(() => false);
      if (btnVisible) {
        await closeBtn.click();
        await this.page.waitForTimeout(500);
      } else {
        break;
      }
    }
  }

  async login(userId, password) {
    await this.goto();
    await this.clickEcomLogin();
    await this.enterUserId(userId);
    await this.enterPassword(password);
    await this.clickLogin();

    // Wait for dashboard to load
    await this.page.waitForURL('**/dashboard', { timeout: 15000 });

    // Wait for loaders
    await this.waitForLoadersToHide();

    // Close all modals
    await this.closeAllModals();

    // Final check
    await this.waitForLoadersToHide();
    await this.page.waitForTimeout(500);
  }
}