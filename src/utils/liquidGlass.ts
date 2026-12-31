import type React from 'react';
import type { BackgroundConfig, LiquidGlassShape } from '../types/caption';
import { hexToRgba } from './color';

export interface LiquidGlassContainerPlan {
  shape: LiquidGlassShape;
  outerStyle: React.CSSProperties;
  innerContentStyle?: React.CSSProperties;
  borderRadiusCss: string;
  clipPathCss?: string;
  refractionStrength: number;
  causticA: string;
  causticB: string;
  hasDoubleWallRim: boolean;
  hasInnerDockPill: boolean;
  hasSplitLensAccent: boolean;
  hasStackedDepthLip: boolean;
  hasCrystallineStreaks: boolean;
  isConvexDome: boolean;
  isChamfered: boolean;
  isDarkMaterial: boolean;
}

/**
 * Computes authentic Apple iOS 26 / VisionOS optical Liquid Glass container geometry & lighting
 * inspired by iOS 26 Lock Screen notification cards, control orbs, and frosted refractive capsules.
 */
export function buildLiquidGlassContainerPlan(
  bg: BackgroundConfig,
  glassTintColor: string,
  isThumb: boolean
): LiquidGlassContainerPlan {
  const shape: LiquidGlassShape = bg.glassShape || 'capsule';
  const refraction = Math.max(0.3, Math.min(1, (bg.glassRefraction ?? 88) / 100));
  const causticA = bg.glassCausticA || glassTintColor || '#BAE6FD';
  const causticB = bg.glassCausticB || '#FFFFFF';

  const isCrystal = bg.glassMaterial === 'crystal' || bg.glassMaterial === 'prism';
  const isFrost = bg.glassMaterial === 'frost';
  const isDark = bg.glassMaterial === 'obsidian' || bg.glassMaterial === 'sapphire';

  // Crisp optical blur calibrated to show sculpted wallpaper curves refracting behind the glass
  const baseBlur = isCrystal
    ? isThumb
      ? 6
      : 12
    : isFrost
      ? isThumb
        ? 12
        : 22
      : isThumb
        ? 9
        : 16;
  const satPct = isCrystal ? 185 : isDark ? 165 : 175;
  const bright = isDark ? 0.96 : isCrystal ? 1.12 : 1.09;

  // Keep glass fill genuinely translucent like iOS 26 Notification Centre & Readability pill
  const tunedOpacity = isDark
    ? Math.min(44, Math.max(24, bg.opacity))
    : Math.min(26, Math.max(10, Math.round(bg.opacity * 0.78)));

  const baseFill = bg.useGradient
    ? `linear-gradient(${bg.gradientAngle || 138}deg, ${hexToRgba(bg.color, tunedOpacity)}, ${hexToRgba(bg.gradientColorEnd, Math.max(8, tunedOpacity - 4))})`
    : hexToRgba(bg.color, tunedOpacity);

  // Subtle diagonal frost & studio specular wash (brighter misty sheen toward lower-right / top-left like iOS 26 pill)
  const opticalSurfaceOverlay = isDark
    ? 'linear-gradient(142deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 38%, rgba(255,255,255,0.06) 72%, rgba(255,255,255,0.18) 100%)'
    : shape === 'capsule'
      ? 'linear-gradient(132deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.06) 36%, rgba(255,255,255,0.12) 68%, rgba(255,255,255,0.36) 100%)'
      : 'linear-gradient(145deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.05) 40%, rgba(255,255,255,0.08) 74%, rgba(255,255,255,0.24) 100%)';

  // Soft curved lens tint near opposite corners
  const edgeLensWash = `radial-gradient(ellipse 64% 68% at 14% 12%, ${hexToRgba(causticA, Math.round(20 * refraction))} 0%, transparent 58%), radial-gradient(ellipse 60% 66% at 88% 90%, ${hexToRgba(causticB, Math.round(18 * refraction))} 0%, transparent 60%)`;

  let borderRadiusCss = `${bg.cornerRadius}px`;
  let clipPathCss: string | undefined;
  let innerContentStyle: React.CSSProperties | undefined;
  const extraOuter: React.CSSProperties = {};

  switch (shape) {
    case 'slab':
      // Sleek iOS 26 Notification Centre wide glass card
      borderRadiusCss = `${Math.max(28, bg.cornerRadius)}px`;
      extraOuter.minWidth = '336px';
      break;
    case 'squircle':
      // Smooth Apple continuous-curve VisionOS / iOS 26 glass widget tile
      borderRadiusCss = `${Math.max(36, bg.cornerRadius)}px`;
      extraOuter.minWidth = '252px';
      extraOuter.minHeight = '166px';
      extraOuter.display = 'flex';
      extraOuter.alignItems = 'center';
      extraOuter.justifyContent = 'center';
      break;
    case 'capsule':
      // Iconic iOS 26 wide stadium "Readability" glass capsule pill
      borderRadiusCss = '9999px';
      extraOuter.minWidth = '344px';
      extraOuter.minHeight = '104px';
      extraOuter.display = 'flex';
      extraOuter.alignItems = 'center';
      extraOuter.justifyContent = 'center';
      break;
    case 'orb':
      // Lock-screen Flashlight / Camera style circular Liquid Glass lens orb
      borderRadiusCss = '9999px';
      extraOuter.minWidth = '192px';
      extraOuter.minHeight = '192px';
      extraOuter.aspectRatio = '1 / 1';
      extraOuter.display = 'flex';
      extraOuter.alignItems = 'center';
      extraOuter.justifyContent = 'center';
      break;
    case 'droplet':
      // Organic curved water-lens glass droplet
      borderRadiusCss = '48% 52% 46% 54% / 56% 44% 56% 44%';
      extraOuter.minWidth = '264px';
      extraOuter.minHeight = '136px';
      extraOuter.display = 'flex';
      extraOuter.alignItems = 'center';
      extraOuter.justifyContent = 'center';
      break;
    case 'dock':
      // Floating iOS 26 bottom/top tab bar glass dock
      borderRadiusCss = '9999px';
      extraOuter.minWidth = '348px';
      break;
    case 'chamfer':
      // Precision cut-crystal beveled glass plaque
      borderRadiusCss = '8px';
      clipPathCss =
        'polygon(20px 0%, calc(100% - 20px) 0%, 100% 20px, 100% calc(100% - 20px), calc(100% - 20px) 100%, 20px 100%, 0% calc(100% - 20px), 0% 20px)';
      extraOuter.minWidth = '300px';
      break;
    case 'ribbon':
      // Sleek kinetic angled glass banner
      borderRadiusCss = `${Math.max(16, Math.min(22, bg.cornerRadius))}px`;
      extraOuter.transform = 'skewX(-10deg)';
      innerContentStyle = { transform: 'skewX(10deg)' };
      extraOuter.minWidth = '318px';
      break;
    case 'split-bar':
      // iOS 26 "While in Work Focus" glass pill with circular frosted icon lens on left
      borderRadiusCss = '9999px';
      extraOuter.minWidth = '352px';
      break;
  }

  const rimScale = isThumb ? 0.65 : 1;

  // Authentic Apple iOS 26 multi-layer optical glass edge & elevation shadow (clean white specular, never garish neon!)
  const shadowLayers = [
    // Razor-sharp pure white upper meniscus edge catchlight
    `inset 0 ${(1.5 * rimScale).toFixed(1)}px ${(1.2 * rimScale).toFixed(1)}px rgba(255,255,255,${isDark ? '0.68' : '0.94'})`,
    // Left-top luminous glass curvature glow
    `inset ${(1.4 * rimScale).toFixed(1)}px ${(1.2 * rimScale).toFixed(1)}px ${(2.8 * rimScale).toFixed(1)}px rgba(255,255,255,${isDark ? '0.36' : '0.58'})`,
    // Soft upper glass dome internal frost light
    `inset 0 ${(10 * rimScale).toFixed(1)}px ${(22 * rimScale).toFixed(1)}px rgba(255,255,255,${isDark ? '0.09' : '0.18'})`,
    // Lower-right bright specular rim rebound (classic iOS 26 glass curve)
    `inset -${(1.5 * rimScale).toFixed(1)}px -${(1.6 * rimScale).toFixed(1)}px ${(2.4 * rimScale).toFixed(1)}px rgba(255,255,255,${isDark ? '0.34' : '0.62'})`,
    // Whisper-subtle tinted glass caustic edge pinch
    `inset 0 -${(3 * rimScale).toFixed(1)}px ${(10 * rimScale).toFixed(1)}px ${hexToRgba(causticA, Math.round(28 * refraction))}`,
    // Soft atmospheric glass elevation shadow (cool deep ocean-navy instead of muddy black)
    `0 ${(16 * rimScale).toFixed(1)}px ${(38 * rimScale).toFixed(1)}px rgba(4,18,48,0.34)`,
    `0 ${(4 * rimScale).toFixed(1)}px ${(12 * rimScale).toFixed(1)}px rgba(4,18,48,0.20)`,
  ];

  const outerStyle: React.CSSProperties = {
    background: `${edgeLensWash}, ${opticalSurfaceOverlay}, ${baseFill}`,
    backdropFilter: `blur(${baseBlur}px) saturate(${satPct}%) contrast(1.04) brightness(${bright})`,
    WebkitBackdropFilter: `blur(${baseBlur}px) saturate(${satPct}%) contrast(1.04) brightness(${bright})`,
    padding: `${bg.paddingY}px ${bg.paddingX}px`,
    borderRadius: borderRadiusCss,
    clipPath: clipPathCss,
    // Hairline pearlescent glass rim (directional bright arc is overlaid cleanly in CaptionRenderer)
    border: `${Math.max(1.1, Math.min(1.5, bg.borderThickness || 1.25))}px solid rgba(255,255,255,${isDark ? '0.36' : '0.58'})`,
    boxShadow: shadowLayers.join(', '),
    ...extraOuter,
  };

  return {
    shape,
    outerStyle,
    innerContentStyle,
    borderRadiusCss,
    clipPathCss,
    refractionStrength: refraction,
    causticA,
    causticB,
    hasDoubleWallRim: shape === 'squircle' || shape === 'orb' || shape === 'droplet',
    hasInnerDockPill: shape === 'dock',
    hasSplitLensAccent: shape === 'split-bar',
    hasStackedDepthLip: shape === 'slab',
    hasCrystallineStreaks: shape === 'capsule' || shape === 'chamfer',
    isConvexDome: shape === 'orb' || shape === 'droplet',
    isChamfered: shape === 'chamfer',
    isDarkMaterial: isDark,
  };
}
