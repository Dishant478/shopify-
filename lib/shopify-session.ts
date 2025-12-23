// Shopify session management utility

// Declare global variable for session storage
declare global {
  var shopifySessions: Record<string, any> | undefined;
}

export class ShopifySessionManager {
  static getSession(shop: string): any {
    if (typeof global === 'undefined') return null;
    
    global.shopifySessions = global.shopifySessions || {};
    return global.shopifySessions[shop] || null;
  }

  static setSession(shop: string, session: any): void {
    if (typeof global === 'undefined') return;
    
    global.shopifySessions = global.shopifySessions || {};
    global.shopifySessions[shop] = session;
  }

  static clearSession(shop: string): void {
    if (typeof global === 'undefined') return;
    
    global.shopifySessions = global.shopifySessions || {};
    delete global.shopifySessions[shop];
  }
}