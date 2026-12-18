import { useState } from "react";

const menu = [
  { name: "Roasted mushroom bowl", price: 12, description: "Pearl barley, thyme and pickled onion" },
  { name: "Lemon salmon bowl", price: 15, description: "Wild rice, cucumber and dill" },
];
const button = "rounded-xl bg-orange-900 px-4 py-3 font-semibold text-white hover:bg-orange-950";
const option = "rounded-xl border border-orange-900/20 bg-white p-3 text-left aria-pressed:border-orange-800 aria-pressed:bg-orange-50";
const pickupStages = ["Order received", "Preparing your meal", "Ready for pickup", "Collected"];

export default function RestaurantDemo() {
  const [dish, setDish] = useState(menu[0]);
  const [extra, setExtra] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [delivery, setDelivery] = useState(false);
  const [screen, setScreen] = useState<"menu" | "cart" | "tracking">("menu");
  const [stage, setStage] = useState(0);
  const subtotal = (dish.price + (extra ? 2 : 0)) * quantity;
  const total = subtotal + (delivery ? 4 : 0);
  const progress = delivery ? ["Order received", "Preparing your meal", "Out for delivery", "Delivered"] : pickupStages;

  if (screen === "menu") return <>
    <div className="rounded-2xl bg-orange-100 p-5 text-orange-950">
      <p className="text-xs font-bold uppercase tracking-widest">Kallio · Helsinki</p>
      <h4 className="mt-1 font-serif text-3xl">Birch Kitchen</h4>
      <p>Lunch menu · 11:00 to 15:00</p>
    </div>
    <div className="grid gap-2">
      {menu.map(item => <button key={item.name} className={option} aria-pressed={dish === item} onClick={() => setDish(item)}>
        <span className="flex justify-between gap-2"><strong>{item.name}</strong>€{item.price}</span>
        <span className="text-slate-600">{item.description}</span>
      </button>)}
    </div>
    <label className="flex items-center gap-3 p-1">
      <input type="checkbox" className="size-5 accent-orange-900" checked={extra} onChange={e => setExtra(e.target.checked)} />
      Add avocado · €2 per bowl
    </label>
    <button className={button} onClick={() => setScreen("cart")}>Add to cart · €{subtotal}</button>
  </>;

  if (screen === "tracking") return <>
    <div role="status">
      <p className="text-orange-900">Sample order #042 · €{total}</p>
      <h4 className="mt-2 text-2xl font-bold">{progress[stage]}</h4>
    </div>
    <ol className="space-y-4">
      {progress.map((label, index) => <li key={label} aria-current={index === stage ? "step" : undefined}
        className={index <= stage ? "font-semibold text-orange-900" : "text-slate-600"}>
        <span className="mr-3 inline-block rounded-full bg-orange-100 px-3 py-1">{index + 1}</span>{label}
      </li>)}
    </ol>
    {stage < progress.length - 1
      ? <button className={button} onClick={() => setStage(stage + 1)}>Advance sample order</button>
      : <p>Sample order complete. No payment or order was sent.</p>}
  </>;

  return <>
    <h4 className="text-2xl font-bold">Your cart</h4>
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <strong>{dish.name}{extra && " + avocado"}</strong>
      <div className="mt-3 flex items-center gap-4">
        <button className={option} disabled={quantity === 1} aria-label="Remove one" onClick={() => setQuantity(quantity - 1)}>−</button>
        {quantity}
        <button className={option} aria-label="Add one" onClick={() => setQuantity(quantity + 1)}>+</button>
        <span className="ml-auto">€{subtotal}</span>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <button className={option} aria-pressed={!delivery} onClick={() => setDelivery(false)}>Pickup · Free</button>
      <button className={option} aria-pressed={delivery} onClick={() => setDelivery(true)}>Delivery · €4</button>
    </div>
    <p>{delivery ? "Sample address · 12 Birch Lane, Helsinki" : "Collect at Birch Kitchen in 20 minutes"}</p>
    <button className={button} onClick={() => setScreen("tracking")}>Place sample order · €{total}</button>
    <button className="p-2 underline" onClick={() => setScreen("menu")}>Edit meal</button>
  </>;
}
