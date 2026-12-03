import { useShop } from '../context/ShopContext.jsx';

export default function Toast() {
  const { message } = useShop();
  if (!message) return null;
  return (
    <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 glass px-6 py-3 text-sm">
      {message}
    </div>
  );
}
