import { registerRoot } from "remotion";
import { AiMindShort } from "./AiMindShort";
import { Composition } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

// Load Google Fonts
loadFont();
loadInter();

export const Root = () => {
  return (
    <Composition
      id="AiMindShort"
      component={AiMindShort}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={1005}
    />
  );
};

registerRoot(Root);
