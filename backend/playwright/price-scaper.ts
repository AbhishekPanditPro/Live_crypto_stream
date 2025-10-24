// price-scraper.ts

import { chromium, Browser, BrowserContext, Page } from 'playwright';

let browser: Browser | null = null;
let context: BrowserContext | null = null;

// function to initialize the Playwright browser
async function initializeBrowser(): Promise<void> {
  if (browser) return;
  browser = await chromium.launch({ headless: false });
  context = await browser.newContext();
  console.log("Playwright browser initialized.");
}

// function to close the Playwright browser
async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
    console.log("Playwright browser closed.");
  }
}

// function to fetch the current price of a cryptocurrency from TradingView
async function fetchCryptoPrice(ticker: string): Promise<string | null> {
  if (!context) {
    throw new Error("Browser not initialized. Call initializeBrowser() first.");
  }

  const page = await context.newPage();
  const url = `https://www.tradingview.com/symbols/${ticker}/?exchange=BINANCE`;
  const priceSelector = '.js-symbol-last';

  try {
    // go to the TradingView page for the given ticker
    await page.goto(url, { timeout: 60000 });

    // check if the page loaded correctly by looking for a known element
    const pageTitle = await page.title();
    if (pageTitle.includes("Page not found — TradingView")) {
      console.log(`Error: Ticker "${ticker}" could not be found.`);
      return null;
    }
  
    // wait for the price element to be visible
    await page.waitForSelector(priceSelector, { timeout: 30000 });

    // extract the price text
    const currentPrice = await page.evaluate((selector) => {
      const element = document.querySelector(selector);
      return element ? element.textContent : null;
    }, priceSelector);

    // return the current price or null
    return currentPrice ? currentPrice.trim() : null;

  } catch (error) {
    // log any errors that occur during the scraping process
    console.error(`Failed to fetch price for ${ticker}:`, error);
    return null;

  } finally {
    // ensure the page is closed to free up resources
    await page.close();
  }
}


// exports the functions using the CommonJS syntax.
module.exports = {
  initializeBrowser,
  closeBrowser,
  fetchCryptoPrice,
};