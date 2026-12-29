import { useCallback, useEffect, useMemo, useState } from "react";
import About from "../components/About";
import Advantages from "../components/Advantages";
import Catalog from "../components/Catalog";
import Contacts from "../components/Contacts";
import Delivery from "../components/Delivery";
import Hero from "../components/Hero";
import OrderModal from "../components/OrderModal";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import Wholesale from "../components/Wholesale";
import { fetchCatalog } from "../api";
import type { CatalogSeries, Product } from "../types";

export default function HomePage() {
  const [series, setSeries] = useState<CatalogSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchCatalog();
      setSeries(data.series);
    } catch {
      setError(
        "Не удалось загрузить каталог. Проверьте соединение и попробуйте ещё раз.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const products = useMemo(
    () => series.flatMap((item) => item.products),
    [series],
  );

  return (
    <div id="top" className="site">
      <SiteHeader />
      <main>
        <Hero products={products} />
        <Advantages />
        <Catalog
          series={series}
          loading={loading}
          error={error}
          onRetry={loadCatalog}
          onOrder={setSelectedProduct}
        />
        <Wholesale />
        <Delivery />
        <About />
        <Contacts />
      </main>
      <SiteFooter />
      <OrderModal
        product={selectedProduct}
        products={products}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
