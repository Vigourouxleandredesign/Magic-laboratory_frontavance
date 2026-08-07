import { useMemo } from "react";
import {
  EffectComposer,
  Bloom,
  Vignette,
  BrightnessContrast,
  HueSaturation,
  Noise,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { folder } from "leva";
import { useAppControls } from "../hooks/useAppControls";

const DEFAULT_POST = {
  enabled: true,
  bloomEnabled: true,
  bloomIntensity: 1,
  bloomLuminanceThreshold: 0.84,
  bloomLuminanceSmoothing: 0.34,
  bloomMipmapBlur: true,
  vignetteEnabled: true,
  vignetteOffset: 0.17,
  vignetteDarkness: 0.68,
  brightnessContrastEnabled: true,
  brightness: -0.01,
  contrast: 0.03,
  hueSaturationEnabled: false,
  hue: -0.01,
  saturation: -0.41,
  noiseEnabled: false,
  noiseOpacity: 0.18,
};

export default function PostProcessing() {
  const schema = useMemo(
    () => ({
      PostProcessing: folder({
        enabled: DEFAULT_POST.enabled,
        Bloom: folder({
          bloomEnabled: DEFAULT_POST.bloomEnabled,
          bloomIntensity: {
            value: DEFAULT_POST.bloomIntensity,
            min: 0,
            max: 3,
            step: 0.05,
          },
          bloomLuminanceThreshold: {
            value: DEFAULT_POST.bloomLuminanceThreshold,
            min: 0,
            max: 1,
            step: 0.01,
          },
          bloomLuminanceSmoothing: {
            value: DEFAULT_POST.bloomLuminanceSmoothing,
            min: 0,
            max: 1,
            step: 0.01,
          },
          bloomMipmapBlur: DEFAULT_POST.bloomMipmapBlur,
        }),
        Vignette: folder({
          vignetteEnabled: DEFAULT_POST.vignetteEnabled,
          vignetteOffset: {
            value: DEFAULT_POST.vignetteOffset,
            min: 0,
            max: 1,
            step: 0.01,
          },
          vignetteDarkness: {
            value: DEFAULT_POST.vignetteDarkness,
            min: 0,
            max: 1,
            step: 0.01,
          },
        }),
        BrightnessContrast: folder({
          brightnessContrastEnabled: DEFAULT_POST.brightnessContrastEnabled,
          brightness: {
            value: DEFAULT_POST.brightness,
            min: -1,
            max: 1,
            step: 0.01,
          },
          contrast: {
            value: DEFAULT_POST.contrast,
            min: -1,
            max: 1,
            step: 0.01,
          },
        }),
        HueSaturation: folder({
          hueSaturationEnabled: DEFAULT_POST.hueSaturationEnabled,
          hue: {
            value: DEFAULT_POST.hue,
            min: -Math.PI,
            max: Math.PI,
            step: 0.01,
          },
          saturation: {
            value: DEFAULT_POST.saturation,
            min: -1,
            max: 1,
            step: 0.01,
          },
        }),
        Noise: folder({
          noiseEnabled: DEFAULT_POST.noiseEnabled,
          noiseOpacity: {
            value: DEFAULT_POST.noiseOpacity,
            min: 0,
            max: 0.5,
            step: 0.01,
          },
        }),
      }),
    }),
    [],
  );

  const {
    enabled,
    bloomEnabled,
    bloomIntensity,
    bloomLuminanceThreshold,
    bloomLuminanceSmoothing,
    bloomMipmapBlur,
    vignetteEnabled,
    vignetteOffset,
    vignetteDarkness,
    brightnessContrastEnabled,
    brightness,
    contrast,
    hueSaturationEnabled,
    hue,
    saturation,
    noiseEnabled,
    noiseOpacity,
  } = useAppControls(schema);

  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {bloomEnabled && (
        <Bloom
          intensity={bloomIntensity}
          luminanceThreshold={bloomLuminanceThreshold}
          luminanceSmoothing={bloomLuminanceSmoothing}
          mipmapBlur={bloomMipmapBlur}
        />
      )}
      {vignetteEnabled && (
        <Vignette
          offset={vignetteOffset}
          darkness={vignetteDarkness}
          blendFunction={BlendFunction.NORMAL}
        />
      )}
      {brightnessContrastEnabled && (
        <BrightnessContrast brightness={brightness} contrast={contrast} />
      )}
      {hueSaturationEnabled && (
        <HueSaturation hue={hue} saturation={saturation} />
      )}
      {noiseEnabled && (
        <Noise
          opacity={noiseOpacity}
          blendFunction={BlendFunction.SOFT_LIGHT}
        />
      )}
    </EffectComposer>
  );
}
