import { AppRouter } from "./AppRouter";
import { AppProviders } from "./providers";

export function App() {
  return (
    <AppProviders>
      <div className="app-frame">
        <div className="rotate-device" role="status">
          <div className="rotate-icon" aria-hidden="true">↻</div>
          <h1>기기를 가로로 돌려주세요</h1>
          <p>Aliens on Air는 모바일 가로 화면에서 플레이할 수 있습니다.</p>
        </div>
        <div className="game-root">
          <AppRouter />
        </div>
      </div>
    </AppProviders>
  );
}
