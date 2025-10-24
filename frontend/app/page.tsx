"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "@connectrpc/connect";
import { PriceService } from "../../gen/connectrpc/price/v1/price_pb";
import { createConnectTransport } from "@connectrpc/connect-web";
import "./style.css";

// creating a data structure for price result with name and price
interface PriceResult {
  name: string;
  price: string;
}
// creating a transport and client for ConnectRPC
const transport = createConnectTransport({
  baseUrl: "http://localhost:8090",
});
const client = createClient(PriceService, transport);

// changing the sytle to to bold for 1 second when price is changed
function FlashingPrice({ price }: { price: string }) {
  const [flash, setFlash] = useState(false);
  const prev = useRef(price);

  useEffect(() => {
    if (price !== "Loading..." && prev.current !== price) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 1000);
      prev.current = price;
      return () => clearTimeout(t);
    }
  }, [price]);

  return (
    <span className={flash ? "price price--flash" : "price"}>${price}</span>
  );
}

// main PricePage component
export default function PricePage() {
  // state to hold the item name input, list of price results, and error messages
  const [itemName, setItemName] = useState<string>("");
  const [priceList, setPriceList] = useState<PriceResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  // function to add a ticker to the priceList
  const addTickerToList = (ticker: string) => {
    // basic validation for empty input and duplicates
    if (!ticker) {
      setError("Ticker cannot be empty.");
      return;
    }
    // check for duplicates in a case-insensitive manner
    if (
      priceList.find((item) => item.name.toUpperCase() === ticker.toUpperCase())
    ) {
      setError("Item already exists in the list.");
      return;
    }
    // create a new price result with a loading state
    const newResult = { name: ticker, price: "Loading..." };
    // add the new ticker with a loading state and sort the list alphabetically
    setPriceList((prevList) =>
      [...prevList, newResult].sort((a, b) => a.name.localeCompare(b.name))
    );
    setItemName("");
  };
  // useEffect to handle streaming price updates from the server
  useEffect(() => {
    const controller = new AbortController();

    // function to start streaming price updates
    async function startStreaming() {
      if (priceList.length === 0) {
        return;
      }

      const tickers = priceList.map((item) => item.name);

      console.log("Starting stream for tickers:", tickers);
      // Only clear a persistent connection error when starting a new stream.
      if (error === "Connection to the server failed. Please refresh.") {
        setError(null);
      }
      // Start streaming price updates
      try {
        for await (const update of client.streamPrices(
          { tickers },
          { signal: controller.signal }
        )) {
          console.log("Received update:", update);

          // remove update.name from priceList if update.price is "N/A"
          if (update.price === "N/A") {
            setPriceList((currentList) =>
              currentList.filter(
                (item) => item.name.toUpperCase() !== update.name.toUpperCase()
              )
            );
            setError(`Item ${update.name.toUpperCase()} not found!`);

            continue;
          }
          // update the priceList with the new price
          setPriceList((currentList) =>
            currentList.map((item) =>
              item.name.toUpperCase() === update.name.toUpperCase()
                ? { ...item, price: update.price }
                : item
            )
          );
        }
      } catch (err) {
        // check if the error is from an intentional abort.
        // the error name is often 'AbortError' or 'CanceledError' in different libraries.
        if (
          typeof err === "object" &&
          err !== null &&
          "name" in err &&
          "message" in err &&
          typeof (err as any).name === "string" &&
          typeof (err as any).message === "string" &&
          ((err as any).name === "AbortError" ||
            (err as any).message.includes("canceled"))
        ) {
          console.log(
            "Stream successfully aborted on cleanup.",
            (err as any).name,
            (err as any).message
          );
          // don't set a user-facing error message for intentional cancellations.
          return;
        }

        // handle network or server errors.
        console.error("Stream failed:", err);
        setError("Connection to the server failed. Please refresh.");
      }
    }
    // start the streaming process
    startStreaming();

    // cleanup function to abort the stream when the component unmounts or dependencies change
    return () => {
      controller.abort();
    };
  }, [priceList.map((p) => p.name).join(",")]);

  // a useEffect to automatically clear the error message.
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 3000);
      // clean up the timer if the component unmounts or the error changes
      return () => clearTimeout(timer);
    }
  }, [error]);

  // remove the li element from priceList when the remove button is clicked
  const handleRemove = (ticker: string) => {
    setPriceList((currentList) =>
      currentList.filter(
        (item) => item.name.toUpperCase() !== ticker.toUpperCase()
      )
    );
  };

  return (
    // the main JSX structure of the component
    <main>
      <div className="input-container">
        <div className="input-button-container">
          <input
            className="addCrypto"
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTickerToList(itemName)}
            placeholder="Enter ticker (e.g., BTCUSD)"
          />
          <button onClick={() => addTickerToList(itemName)}>Add</button>
        </div>

        {/* conditionally render the error message from state. */}
        {error && <div className="error-message">{error}</div>}

        <div className="list">
          {priceList.length > 0 && (
            <div>
              <ul className="cryptoList">
                {priceList.map((result) => (
                  <li className="cryptoItem" key={result.name}>
                    <div className="cryptoInfo">
                      <div>{result.name.toUpperCase()}</div>
                      <div>
                        {result.price === "Loading..." ? (
                          <div className="loader"></div>
                        ) : (
                          <FlashingPrice price={result.price} />
                        )}
                      </div>
                    </div>
                    <div
                      className="remove"
                      onClick={() => handleRemove(result.name)}
                    >
                      <img
                        src="/close_40dp_000000_FILL0_wght400_GRAD0_opsz40.svg"
                        alt="Remove"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
