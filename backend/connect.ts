import type { ConnectRouter } from "@connectrpc/connect";
import { PriceService } from "../gen/connectrpc/price/v1/price_pb";
const { fetchCryptoPrice } = require("./playwright/price-scaper");

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default (router: ConnectRouter) =>
  router.service(PriceService, {
    // unary price function is removed
    // async price(req) {
    //       // Normalize the input name to uppercase to make lookup case-insensitive.
    //       const itemName = req.sentence.toUpperCase();
    //       // need to add itemName to the database if it doesn't exist using playwright

    //       const fetchedPrice = await fetchCryptoPrice(itemName);
    //       console.log("This is fetchedPrice:", fetchedPrice);
    //       // store the fetchedPrice in priceDatabase if it's not null
    //       if (fetchedPrice !== null) {
    //         priceDatabase[itemName] = parseFloat(fetchedPrice.replace(/,/g, ''));
    //       }
    //       console.log("This is priceDatabase:", priceDatabase);
    //       const itemPrice = priceDatabase[itemName];

    //       // 3. Check if the item exists in our database.
    //       if (itemPrice === undefined) {
    //         return {
    //           price: `Not found`,
    //         };
    //       }

    //       // 4. If found, return the price as a string.
    //       return {
    //         price: `${itemPrice}`,
    //       };
    //     },

    // streaming price function
    async *streamPrices(req, context) {
      console.log("Client started streaming for tickers:", req.tickers);

      while (!context.signal.aborted) {
        
        // map over the tickers and call your REAL fetch function for each one
        const pricePromises = req.tickers.map(async (ticker) => {
          const fetchedPrice = await fetchCryptoPrice(ticker);

          // return the real price, or a placeholder if it fails
          return {
            name: ticker,
            price: fetchedPrice ? `${fetchedPrice}` : "N/A",
          };
        });

        // wait for all the scraping promises to resolve
        const prices = await Promise.all(pricePromises);

        // yield each real price update to the client
        for (const priceUpdate of prices) {
          yield priceUpdate;
        }

        // wait for 10 seconds before fetching again
        await sleep(10000);
      }

      console.log("Client disconnected, stream ended.");
    },
  });
