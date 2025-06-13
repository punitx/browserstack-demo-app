import { useEffect } from "react";
import Root from "../src/Root";
import "../styles/globals.scss";
import "./style.scss";
import "./signin/style.scss";
import "./orders/style.scss";
import "./offers/style.scss";
import "./checkout/style.scss";
// Component styles
import "../src/components/Newsletter/style.scss";
import "../src/components/Clearfix/style.scss";
import "../src/components/Header/style.scss";
import "../src/components/Shelf/Filter/style.scss";
import "../src/components/Shelf/style.scss";
import "../src/components/Spinner/style.scss";
import "../src/components/Footer/style.scss";
import "../src/components/FloatChart/style.scss";

function MyApp({ Component, pageProps }) {
  return (
    <Root>
      <Component {...pageProps} />
    </Root>
  );
}

export default MyApp;
