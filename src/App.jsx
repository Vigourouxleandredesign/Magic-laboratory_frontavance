import Scene3D from "./components/Scene3D";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Scène 3D — React Three Fiber</h1>
        <p>
          Explore le laboratoire — approche-toi des objets et appuie sur{" "}
          <code>F</code> pour interagir.
        </p>
      </header>
      <div className="canvas-wrapper">
        <Scene3D />
      </div>
    </div>
  );
}
