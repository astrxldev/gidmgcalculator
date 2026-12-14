import { useState } from "react";
import { CoffeeIcon, WalletIcon } from "lucide-react";
import { Button, InputNumber } from "@/components/domain";

export function Donate() {
  const [usd, setUsd] = useState(1);

  return (
    <div className="flex flex-col items-center flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <a href={`https://www.paypal.com/paypalme/lathieuhuan/${usd}usd`} target="_blank">
          <Button variant="primary" shape="square" icon={<WalletIcon />} disabled={!usd}>
            Paypal
          </Button>
        </a>
        <InputNumber
          className="w-12"
          size="medium"
          value={usd}
          min={1}
          max={999}
          onChange={setUsd}
        />
        <span>$</span>
      </div>

      <div className="w-1/2 h-0.5 bg-secondary relative">
        <span className="px-2 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card">
          or
        </span>
      </div>

      <div className="pb-2">
        <a href="https://www.buymeacoffee.com/ronqueroc" target="_blank">
          <Button icon={<CoffeeIcon />}>Buy me a coffee</Button>
        </a>
      </div>
    </div>
  );
}
