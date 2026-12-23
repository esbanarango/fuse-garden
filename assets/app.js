import { Socket } from "../deps/phoenix/priv/static/phoenix.mjs";
import { LiveSocket } from "../deps/phoenix_live_view/priv/static/phoenix_live_view.esm.js";
import { mount } from "./arcade.js";

new LiveSocket("/live", Socket, {
  params: {
    _csrf_token: document.querySelector("meta[name=csrf-token]").content,
  },
  hooks: {
    Arcade: {
      mounted() {
        this.stop = mount(this.el);
      },
      destroyed() {
        this.stop();
      },
    },
  },
}).connect();
