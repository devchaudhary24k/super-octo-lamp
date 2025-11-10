import { ReactLenis } from "lenis/react";

export default function Archive() {
  return (
    <>
      <ReactLenis root />
      <div className="container">
        <div className="archive">
          <img src="/1.jpg" alt="" />
          <img src="/2.jpg" alt="" />
          <img src="/3.jpg" alt="" />
          <img src="/4.jpg" alt="" />
        </div>
      </div>
    </>
  );
}
