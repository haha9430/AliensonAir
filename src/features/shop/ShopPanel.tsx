export function ShopPanel() {
  return (
    <section className="flow-panel shop-panel" data-testid="shop-panel">
      <p className="panel-kicker">SHOP · LOCKED CONTENT</p>
      <h1>상점은 현재 잠겨 있습니다</h1>
      <p>판매 품목, 가격과 구매 효과가 정의되는 후속 콘텐츠에서 정식으로 해금됩니다.</p>
      <small>MVP에서는 규칙이 없는 구매가 자금과 진행 상태를 변경하지 않도록 접근을 차단합니다.</small>
    </section>
  );
}
