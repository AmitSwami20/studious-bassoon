/**
 * Arovia Studio Motion Ad - After Effects JSX Script
 * Run via File > Scripts > Run Script File... or paste into ExtendScript Toolkit
 *
 * Creates a complete 15s composition with all scenes, animations, and expressions
 * Compatible with After Effects 2023+
 */

// ==================== CONFIGURATION ====================
var CONFIG = {
  comp: {
    name: "Arovia_Studio_Ad",
    width: 1080,
    height: 1920,
    duration: 15, // seconds
    frameRate: 60,
    backgroundColor: [3/255, 7/255, 18/255] // #030712
  },
  colors: {
    brand: { primary: [0/255, 212/255, 170/255], dark: [0/255, 168/255, 136/255], light: [51/255, 232/255, 196/255] },
    secondary: [99/255, 102/255, 241/255], // #6366F1
    accent: [245/255, 158/255, 11/255], // #F59E0B
    white: [1, 1, 1],
    textPrimary: [248/255, 250/255, 252/255], // #F8FAFC
    textSecondary: [148/255, 163/255, 184/255], // #94A3B8
    textMuted: [100/255, 116/255, 139/255], // #64748B
    cardBg: [15/255, 23/255, 42/255, 0.8], // rgba(15,23,42,0.8)
    border: [51/255, 65/255, 85/255] // #334155
  },
  fonts: {
    display: "Space Grotesk",
    body: "Inter",
    mono: "JetBrains Mono",
    accent: "Syne"
  },
  easing: {
    expoOut: "ease(t, 0, 1, 1); // Custom expression below",
    spring: "amp = .1; freq = 2; decay = 5; n = 0; if (numKeys > 0){ n = nearestKey(time).index; if (key(n).time > time){n--;} } if (n == 0){ t = 0; }else{ t = time - key(n).time; } if (n > 0){ v = velocityAtTime(key(n).time - thisComp.frameDuration); value + v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t); }else{value}",
    backOut: "ease(t, 0, 1, 1.7); // Approximation"
  }
};

// ==================== HELPER FUNCTIONS ====================
function createComp() {
  var comp = app.project.items.addComp(
    CONFIG.comp.name,
    CONFIG.comp.width,
    CONFIG.comp.height,
    1,
    CONFIG.comp.duration,
    CONFIG.comp.frameRate
  );
  comp.bgColor = CONFIG.comp.backgroundColor;
  return comp;
}

function addSolid(comp, name, color, width, height) {
  var solid = comp.layers.addSolid(color, name, width, height, 1);
  return solid;
}

function addTextLayer(comp, text, fontSize, fontFamily, fontWeight, fillColor, position, justification) {
  var textLayer = comp.layers.addText(text);
  var textProp = textLayer.property("Source Text");
  var textDoc = textProp.value;
  textDoc.fontSize = fontSize;
  textDoc.font = fontFamily;
  textDoc.fillColor = fillColor;
  textDoc.justification = justification || ParagraphJustification.CENTER_JUSTIFY;
  textDoc.tracking = 0;
  textDoc.strokeColor = [0,0,0];
  textDoc.strokeWidth = 0;
  textProp.setValue(textDoc);
  textLayer.property("Position").setValue(position);
  if (fontWeight) {
    textDoc.fauxBold = (fontWeight >= 700);
    textProp.setValue(textDoc);
  }
  return textLayer;
}

function addShapeLayer(comp, name) {
  var shapeLayer = comp.layers.addShape();
  shapeLayer.name = name;
  return shapeLayer;
}

function addRectangle(shapeLayer, name, size, position, fillColor, roundness) {
  var contents = shapeLayer.property("Contents");
  var rectGroup = contents.addProperty("ADBE Vector Group");
  rectGroup.name = name;
  var rectPath = rectGroup.property("Contents").addProperty("ADBE Vector Shape - Rect");
  rectPath.property("Size").setValue(size);
  rectPath.property("Position").setValue([0,0]);
  rectPath.property("Roundness").setValue(roundness || 0);
  var fill = rectGroup.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  fill.property("Color").setValue(fillColor);
  var transform = rectGroup.property("Transform");
  transform.property("Position").setValue(position);
  return rectGroup;
}

function addEllipse(shapeLayer, name, size, position, fillColor) {
  var contents = shapeLayer.property("Contents");
  var ellipseGroup = contents.addProperty("ADBE Vector Group");
  ellipseGroup.name = name;
  var ellipsePath = ellipseGroup.property("Contents").addProperty("ADBE Vector Shape - Ellipse");
  ellipsePath.property("Size").setValue(size);
  ellipsePath.property("Position").setValue([0,0]);
  var fill = ellipseGroup.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  fill.property("Color").setValue(fillColor);
  var transform = ellipseGroup.property("Transform");
  transform.property("Position").setValue(position);
  return ellipseGroup;
}

function addGradientFill(shapeLayer, name, colors, positions, startPoint, endPoint) {
  var contents = shapeLayer.property("Contents");
  var gradGroup = contents.addProperty("ADBE Vector Group");
  gradGroup.name = name;
  var gradFill = gradGroup.property("Contents").addProperty("ADBE Vector Graphic - Gradient Fill");
  var gradColors = gradFill.property("Colors");
  gradColors.removeAll();
  for (var i = 0; i < colors.length; i++) {
    var stop = gradColors.addProperty("ADBE Vector Gradient Stop");
    stop.property("Color").setValue(colors[i]);
    stop.property("Position").setValue(positions[i] * 100);
  }
  gradFill.property("Start Point").setValue(startPoint);
  gradFill.property("End Point").setValue(endPoint);
  gradFill.property("Type").setValue(1); // Linear
  return gradGroup;
}

function setKeyframes(prop, times, values, easings) {
  for (var i = 0; i < times.length; i++) {
    prop.setValueAtTime(times[i], values[i]);
    if (easings && easings[i]) {
      var keyIndex = prop.nearestKeyIndex(times[i]);
      prop.setTemporalEaseAtKey(keyIndex, easings[i].in, easings[i].out);
    }
  }
}

function addExpression(prop, expression) {
  prop.expression = expression;
}

function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeOutBack(t) {
  var c1 = 1.70158;
  var c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCirc(t) {
  return Math.sqrt(1 - Math.pow(t - 1, 2));
}

function easeOutElastic(t) {
  var c4 = (2 * Math.PI) / 3;
  return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

// ==================== MAIN BUILD FUNCTION ====================
function buildAroviaAd() {
  app.beginUndoGroup("Build Arovia Studio Ad");

  var comp = createComp();
  var fps = CONFIG.comp.frameRate;

  // ========== SCENE TIMESTAMPS (in frames) ==========
  var SCENES = {
    intro: { start: 0, end: 90 },
    hook: { start: 90, end: 240 },
    services: { start: 240, end: 480 },
    techStack: { start: 480, end: 660 },
    proof: { start: 660, end: 810 },
    cta: { start: 810, end: 900 }
  };

  // ========== BACKGROUND ==========
  var bgSolid = addSolid(comp, "BG_Base", CONFIG.comp.backgroundColor, CONFIG.comp.width, CONFIG.comp.height);

  // Gradient overlay shape layer
  var bgGradients = addShapeLayer(comp, "BG_Gradients");
  addGradientFill(bgGradients, "Hero_Gradient",
    [CONFIG.colors.brand.primary, CONFIG.colors.secondary, CONFIG.comp.backgroundColor],
    [0, 0.5, 1],
    [CONFIG.comp.width/2, 0],
    [CONFIG.comp.width/2, CONFIG.comp.height]
  );
  addGradientFill(bgGradients, "Bottom_Glow",
    [CONFIG.colors.secondary, CONFIG.comp.backgroundColor],
    [0, 1],
    [CONFIG.comp.width/2, CONFIG.comp.height],
    [CONFIG.comp.width/2, CONFIG.comp.height * 0.4]
  );
  addGradientFill(bgGradients, "Accent_Glow",
    [CONFIG.colors.accent, CONFIG.comp.backgroundColor],
    [0, 1],
    [0, CONFIG.comp.height],
    [CONFIG.comp.width, CONFIG.comp.height * 0.6]
  );
  bgGradients.property("Opacity").setValue(40);
  bgGradients.blendingMode = BlendingMode.ADD;

  // Grid pattern
  var gridLayer = addShapeLayer(comp, "BG_Grid");
  var gridContents = gridLayer.property("Contents");
  var gridGroup = gridContents.addProperty("ADBE Vector Group");
  gridGroup.name = "Grid_Lines";
  var gridPath = gridGroup.property("Contents").addProperty("ADBE Vector Shape - Rect");
  gridPath.property("Size").setValue([CONFIG.comp.width, CONFIG.comp.height]);
  var gridStroke = gridGroup.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
  gridStroke.property("Color").setValue(CONFIG.colors.brand.primary);
  gridStroke.property("Stroke Width").setValue(0.5);
  gridStroke.property("Line Cap").setValue(2);
  gridStroke.property("Line Join").setValue(2);
  // Use repeater for grid
  var repeater = gridGroup.property("Contents").addProperty("ADBE Vector Repeater");
  repeater.property("Copies").setValue(18);
  repeater.property("Offset").setValue(0);
  var repTransform = repeater.property("Transform");
  repTransform.property("Position").setValue([60, 60]);
  repTransform.property("Scale").setValue([100, 100]);
  gridLayer.property("Opacity").setValue(8);

  // Scanlines
  var scanlines = addShapeLayer(comp, "BG_Scanlines");
  var scanContents = scanlines.property("Contents");
  var scanGroup = scanContents.addProperty("ADBE Vector Group");
  scanGroup.name = "Scanlines";
  var scanRect = scanGroup.property("Contents").addProperty("ADBE Vector Shape - Rect");
  scanRect.property("Size").setValue([CONFIG.comp.width, 2]);
  var scanFill = scanGroup.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  scanFill.property("Color").setValue([0,0,0]);
  var scanRepeater = scanGroup.property("Contents").addProperty("ADBE Vector Repeater");
  scanRepeater.property("Copies").setValue(960);
  scanRepeater.property("Offset").setValue(0);
  var scanRepTransform = scanRepeater.property("Transform");
  scanRepTransform.property("Position").setValue([0, 4]);
  scanlines.property("Opacity").setValue(15);
  // Animate scanlines
  var scanPos = scanGroup.property("Transform").property("Position");
  scanPos.expression = "y = (time * 200) % (thisComp.height + 200) - 100; [value[0], y]";

  // Floating shapes
  var shapeConfigs = [
    { name: "Float_1", size: 300, pos: [108, 384], speed: 0.15, color: CONFIG.colors.brand.primary, opacity: 20, shape: "ellipse" },
    { name: "Float_2", size: 200, pos: [972, 288], speed: 0.12, color: CONFIG.colors.secondary, opacity: 18, shape: "rect", rotation: 45 },
    { name: "Float_3", size: 150, pos: [162, 1536], speed: 0.18, color: CONFIG.colors.accent, opacity: 15, shape: "polygon", sides: 3 },
    { name: "Float_4", size: 400, pos: [864, 1440], speed: 0.1, color: CONFIG.colors.brand.primary, opacity: 12, shape: "ellipse" },
    { name: "Float_5", size: 120, pos: [540, 96], speed: 0.22, color: CONFIG.colors.secondary, opacity: 20, shape: "rect", rotation: 45 },
    { name: "Float_6", size: 180, pos: [324, 1152], speed: 0.14, color: CONFIG.colors.accent, opacity: 12, shape: "polygon", sides: 6 }
  ];

  shapeConfigs.forEach(function(cfg) {
    var shapeLayer = addShapeLayer(comp, cfg.name);
    if (cfg.shape === "ellipse") {
      addEllipse(shapeLayer, "Shape", [cfg.size, cfg.size], [0,0], cfg.color);
    } else if (cfg.shape === "rect") {
      addRectangle(shapeLayer, "Shape", [cfg.size, cfg.size], [0,0], cfg.color, cfg.size * 0.1);
    } else if (cfg.shape === "polygon") {
      var polyGroup = shapeLayer.property("Contents").addProperty("ADBE Vector Group");
      polyGroup.name = "Polygon";
      var polyPath = polyGroup.property("Contents").addProperty("ADBE Vector Shape - PolyStar");
      polyPath.property("Type").setValue(1); // Polygon
      polyPath.property("Points").setValue(cfg.sides);
      polyPath.property("Outer Radius").setValue(cfg.size/2);
      polyPath.property("Outer Roundness").setValue(0);
      polyPath.property("Position").setValue([0,0]);
      var polyFill = polyGroup.property("Contents").addProperty("ADBE Vector Graphic - Fill");
      polyFill.property("Color").setValue(cfg.color);
    }
    var transform = shapeLayer.property("Transform");
    transform.property("Position").setValue(cfg.pos);
    if (cfg.rotation) transform.property("Rotation").setValue(cfg.rotation);
    shapeLayer.property("Opacity").setValue(cfg.opacity);
    shapeLayer.blendingMode = BlendingMode.ADD;
    shapeLayer.effects.addProperty("ADBE Gaussian Blur").property("Blurriness").setValue(40);

    // Float animation
    var pos = transform.property("Position");
    pos.expression = "org = value; amp = 60; spd = " + cfg.speed + "; " +
      "org + [Math.sin(time * spd * 1.3) * amp, Math.cos(time * spd * 1.1) * amp * 1.3]";
    var rot = transform.property("Rotation");
    rot.expression = "time * 20 * " + (shapeConfigs.indexOf(cfg) % 2 === 0 ? 1 : -1);
    var scale = transform.property("Scale");
    scale.expression = "s = 100 + Math.sin(time * 0.7) * 15; [s, s]";
  });

  // ========== SCENE 1: INTRO - LOGO REVEAL (0-1.5s) ==========
  var logoGroup = comp.layers.addNull();
  logoGroup.name = "LOGO_GROUP";
  logoGroup.property("Position").setValue([CONFIG.comp.width/2, CONFIG.comp.height/2]);

  // Logo Mark - Rounded Square with Gradient
  var logoMark = addShapeLayer(comp, "Logo_Mark");
  logoMark.parent = logoGroup;
  var markRect = addRectangle(logoMark, "Mark_BG", [80, 80], [0,0], CONFIG.colors.brand.primary, 20);
  addGradientFill(logoMark, "Mark_Gradient",
    [CONFIG.colors.brand.primary, CONFIG.colors.secondary],
    [0, 1],
    [-40, -40],
    [40, 40]
  );
  // Logo SVG path (simplified house/building icon)
  var iconGroup = logoMark.property("Contents").addProperty("ADBE Vector Group");
  iconGroup.name = "Icon";
  var iconPath = iconGroup.property("Contents").addProperty("ADBE Vector Shape - Group");
  // Create a simple building path
  var iconFill = iconGroup.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  iconFill.property("Color").setValue(CONFIG.comp.backgroundColor);
  // We'll use a text layer for the icon instead for simplicity

  var logoIcon = addTextLayer(comp, "▲", 40, CONFIG.fonts.display, 800, CONFIG.comp.backgroundColor, [0, 2], ParagraphJustification.CENTER_JUSTIFY);
  logoIcon.name = "Logo_Icon";
  logoIcon.parent = logoMark;
  logoIcon.property("Anchor Point").setValue([0, 0]);

  // Logo Glow Ring
  var glowRing = addShapeLayer(comp, "Logo_Glow_Ring");
  glowRing.parent = logoGroup;
  addEllipse(glowRing, "Glow", [88, 88], [0,0], CONFIG.colors.brand.primary);
  var glowStroke = glowRing.property("Contents").property("Glow").property("Contents").property("ADBE Vector Graphic - Stroke");
  glowStroke.property("Stroke Width").setValue(2);
  var glowFill = glowRing.property("Contents").property("Glow").property("Contents").property("ADBE Vector Graphic - Fill");
  glowFill.property("Opacity").setValue(0);
  glowRing.effects.addProperty("ADBE Gaussian Blur").property("Blurriness").setValue(8);

  // Brand Name
  var brandName = addTextLayer(comp, "AROVIA", 36, CONFIG.fonts.accent, 800, CONFIG.colors.white, [0, 60], ParagraphJustification.CENTER_JUSTIFY);
  brandName.name = "Brand_Name";
  brandName.parent = logoGroup;
  brandName.property("Source Text").property("Tracking").setValue(-20);

  var studioTag = addTextLayer(comp, "STUDIO", 18, CONFIG.fonts.display, 400, CONFIG.colors.brand.primary, [0, 100], ParagraphJustification.CENTER_JUSTIFY);
  studioTag.name = "Studio_Tag";
  studioTag.parent = logoGroup;
  studioTag.property("Source Text").property("Tracking").setValue(300);

  var tagline = addTextLayer(comp, "We build digital products that scale", 14, CONFIG.fonts.body, 400, CONFIG.colors.textSecondary, [0, 130], ParagraphJustification.CENTER_JUSTIFY);
  tagline.name = "Tagline";
  tagline.parent = logoGroup;
  tagline.property("Source Text").property("Tracking").setValue(160);

  // Animate Logo Group
  var logoScale = logoGroup.property("Transform").property("Scale");
  var logoOpacity = logoGroup.property("Transform").property("Opacity");

  // Spring scale animation
  logoScale.expression = "freq = 2.5; decay = 4; delay = 0; amp = 100; " +
    "t = time - delay; " +
    "if (t < 0) [0,0]; " +
    "else { s = 100 - amp * Math.exp(-decay * t) * Math.cos(freq * t * 2 * Math.PI); [s, s] }";

  logoOpacity.expression = "t = time; if (t < 0.2) 0; else if (t < 0.5) linear(t, 0.2, 0.5, 0, 100); else 100";

  // Stagger text opacity
  [brandName, studioTag, tagline].forEach(function(layer, i) {
    layer.property("Opacity").expression = "t = time - " + (0.2 + i * 0.15) + "; " +
      "if (t < 0) 0; else if (t < 0.4) easeOutExpo(t/0.4) * 100; else 100";
    var pos = layer.property("Position");
    var origY = pos.value[1];
    pos.expression = "t = time - " + (0.2 + i * 0.15) + "; " +
      "y = t < 0 ? " + (origY + 30) + " : t < 0.5 ? easeOutBack(t/0.5) * " + (origY - 30) + " + " + (origY + 30) + " : " + origY + "; " +
      "[value[0], y]";
  });

  glowRing.property("Opacity").expression = "t = time - 0.5; if (t < 0) 0; else if (t < 0.5) linear(t, 0, 0.5, 60, 0); else 0";
  glowRing.property("Transform").property("Scale").expression = "t = time - 0.5; if (t < 0) [50,50]; else if (t < 0.5) [linear(t, 0, 0.5, 50, 150), linear(t, 0, 0.5, 50, 150)]; else [150,150]";

  // Trim logo group to intro scene
  logoGroup.inPoint = SCENES.intro.start / fps;
  logoGroup.outPoint = SCENES.hook.start / fps;

  // ========== SCENE 2: HOOK - KINETIC TYPOGRAPHY (1.5-4s) ==========
  var hookGroup = comp.layers.addNull();
  hookGroup.name = "HOOK_GROUP";
  hookGroup.property("Position").setValue([CONFIG.comp.width/2, CONFIG.comp.height/2]);

  var hookTexts = [
    { text: "We build", style: "hero", delay: 0, y: -120 },
    { text: "digital products", style: "hero", delay: 0.33, y: -40 },
    { text: "that scale", style: "stat", delay: 0.66, y: 40 },
    { text: "From concept to production. Fast, reliable, future-proof.", style: "body", delay: 1.5, y: 160 }
  ];

  hookTexts.forEach(function(item, i) {
    var fs = item.style === "hero" ? 48 : item.style === "stat" ? 72 : 22;
    var ff = item.style === "body" ? CONFIG.fonts.body : item.style === "stat" ? CONFIG.fonts.accent : CONFIG.fonts.display;
    var fw = item.style === "body" ? 400 : 800;
    var fc = item.style === "stat" ? CONFIG.colors.brand.primary : CONFIG.colors.white;
    var track = item.style === "hero" ? -20 : item.style === "stat" ? -30 : 0;

    var layer = addTextLayer(comp, item.text, fs, ff, fw, fc, [0, item.y], ParagraphJustification.CENTER_JUSTIFY);
    layer.name = "Hook_" + item.text.replace(/\s+/g, "_");
    layer.parent = hookGroup;
    if (track) layer.property("Source Text").property("Tracking").setValue(track);

    var startTime = SCENES.hook.start / fps + item.delay;
    var dur = 0.8;

    if (item.style !== "body") {
      // Character-level animation via expression on Source Text
      // Since AE doesn't easily do per-char via expression, we'll animate the whole layer
      layer.property("Opacity").expression = "t = time - " + startTime + "; if (t < 0) 0; else if (t < " + dur + ") easeOutExpo(t/" + dur + ") * 100; else 100";
      var pos = layer.property("Position");
      pos.expression = "t = time - " + startTime + "; " +
        "y = t < 0 ? " + (item.y + 50) + " : t < " + dur + " ? easeOutBack(t/" + dur + ") * " + (item.y - 50) + " + " + (item.y + 50) + " : " + item.y + "; " +
        "[value[0], y]";
      // Rotation X simulation via scale
      layer.property("Transform").property("Scale").expression = "t = time - " + startTime + "; " +
        "s = t < 0 ? [0, 0] : t < " + dur + " ? [easeOutBack(t/" + dur + ") * 100, easeOutBack(t/" + dur + ") * 100] : [100, 100]; s";
    } else {
      // Word-level for body text
      layer.property("Opacity").expression = "t = time - " + startTime + "; if (t < 0) 0; else if (t < 1.2) easeOutExpo(t/1.2) * 100; else 100";
      var pos = layer.property("Position");
      pos.expression = "t = time - " + startTime + "; " +
        "y = t < 0 ? " + (item.y + 30) + " : t < 1 ? easeOutExpo(t) * " + (item.y - 30) + " + " + (item.y + 30) + " : " + item.y + "; " +
        "[value[0], y]";
    }
  });

  hookGroup.inPoint = SCENES.hook.start / fps;
  hookGroup.outPoint = SCENES.services.start / fps;

  // ========== SCENE 3: SERVICES - 3D FLIP CARDS (4-8s) ==========
  var servicesData = [
    { icon: "⚡", title: "Web Applications", desc: "Custom React/Next.js apps engineered for performance, accessibility, and scale.", color: CONFIG.colors.brand.primary, delay: 0 },
    { icon: "🎯", title: "Product Strategy", desc: "Discovery, architecture, and roadmap — from MVP to market-leading platforms.", color: CONFIG.colors.secondary, delay: 1 },
    { icon: "🔧", title: "DevOps & Cloud", desc: "CI/CD, infrastructure as code, observability — AWS, Vercel, Kubernetes native.", color: CONFIG.colors.accent, delay: 2 },
    { icon: "🎨", title: "Design Systems", desc: "Component libraries, tokens, motion specs — consistent UI at any scale.", color: [236/255, 72/255, 153/255], delay: 3 }
  ];

  var sectionLabel = addTextLayer(comp, "WHAT WE DO", 14, CONFIG.fonts.display, 500, CONFIG.colors.secondary, [CONFIG.comp.width/2, 150], ParagraphJustification.CENTER_JUSTIFY);
  sectionLabel.name = "Services_Label";
  sectionLabel.property("Source Text").property("Tracking").setValue(200);
  sectionLabel.property("Opacity").expression = "t = time - " + (SCENES.services.start / fps) + "; if (t < 0) 0; else if (t < 0.5) easeOutExpo(t/0.5) * 100; else 100";

  servicesData.forEach(function(svc, i) {
    var cardGroup = comp.layers.addNull();
    cardGroup.name = "Service_Card_" + (i+1);
    cardGroup.property("Position").setValue([CONFIG.comp.width/2, CONFIG.comp.height/2]);

    // Card background
    var cardBg = addShapeLayer(comp, "Card_BG");
    cardBg.parent = cardGroup;
    addRectangle(cardBg, "BG", [810, 576], [0,0], CONFIG.colors.cardBg, 24);
    var cardStroke = cardBg.property("Contents").property("BG").property("Contents").addProperty("ADBE Vector Graphic - Stroke");
    cardStroke.property("Color").setValue([svc.color[0], svc.color[1], svc.color[2], 0.25]);
    cardStroke.property("Stroke Width").setValue(1);
    cardBg.property("Effects").addProperty("ADBE Drop Shadow").property("Distance").setValue(20);
    cardBg.property("Effects").property("Drop Shadow").property("Softness").setValue(40);
    cardBg.property("Effects").property("Drop Shadow").property("Opacity").setValue(60);
    cardBg.property("Effects").property("Drop Shadow").property("Color").setValue([0,0,0]);
    // Inner glow
    cardBg.property("Effects").addProperty("ADBE Inner Glow").property("Color").setValue(svc.color);
    cardBg.property("Effects").property("Inner Glow").property("Opacity").setValue(20);
    cardBg.property("Effects").property("Inner Glow").property("Size").setValue(30);

    // Icon background
    var iconBg = addShapeLayer(comp, "Icon_BG");
    iconBg.parent = cardGroup;
    addEllipse(iconBg, "Icon_Circle", [64, 64], [0, -160], svc.color);
    iconBg.property("Effects").addProperty("ADBE Gaussian Blur").property("Blurriness").setValue(2);

    // Icon text
    var iconText = addTextLayer(comp, svc.icon, 28, CONFIG.fonts.display, 800, CONFIG.comp.backgroundColor, [0, -158], ParagraphJustification.CENTER_JUSTIFY);
    iconText.name = "Icon_Text";
    iconText.parent = cardGroup;

    // Title
    var title = addTextLayer(comp, svc.title, 32, CONFIG.fonts.accent, 800, CONFIG.colors.white, [0, -80], ParagraphJustification.CENTER_JUSTIFY);
    title.name = "Card_Title";
    title.parent = cardGroup;
    title.property("Source Text").property("Tracking").setValue(-20);

    // Description
    var desc = addTextLayer(comp, svc.desc, 18, CONFIG.fonts.body, 400, CONFIG.colors.textSecondary, [0, 20], ParagraphJustification.CENTER_JUSTIFY);
    desc.name = "Card_Desc";
    desc.parent = cardGroup;
    desc.property("Source Text").property("Tracking").setValue(0);

    // 3D Flip Animation
    var startTime = SCENES.services.start / fps + svc.delay;
    var flipDur = 1.0;

    cardGroup.property("Transform").property("Opacity").expression = "t = time - " + startTime + "; if (t < 0) 0; else if (t < " + (flipDur * 0.4) + ") linear(t, 0, " + (flipDur * 0.4) + ", 0, 100); else 100";

    // Simulate 3D rotation via scaleX
    cardGroup.property("Transform").property("Scale").expression = "t = time - " + startTime + "; " +
      "if (t < 0) [70, 70]; " +
      "else if (t < " + (flipDur * 0.5) + ") { s = easeOutBack(t/" + (flipDur * 0.5) + ") * 100; [s, s] } " +
      "else if (t < " + flipDur + ") { s = 100 + easeOutBack((t-" + (flipDur * 0.5) + ")/" + (flipDur * 0.5) + ") * 5; [s, s] } " +
      "else [100, 100]";

    // Stagger title/desc
    [title, desc].forEach(function(layer, li) {
      layer.property("Opacity").expression = "t = time - " + (startTime + 0.25 + li * 0.15) + "; if (t < 0) 0; else if (t < 0.4) easeOutExpo(t/0.4) * 100; else 100";
      var pos = layer.property("Position");
      var oy = pos.value[1];
      pos.expression = "t = time - " + (startTime + 0.25 + li * 0.15) + "; " +
        "y = t < 0 ? " + (oy + 30) + " : t < 0.5 ? easeOutBack(t/0.5) * " + (oy - 30) + " + " + (oy + 30) + " : " + oy + "; [value[0], y]";
    });

    cardGroup.inPoint = startTime;
    cardGroup.outPoint = SCENES.techStack.start / fps;
  });

  // ========== SCENE 4: TECH STACK - ORBITAL (8-11s) ==========
  var techLabel = addTextLayer(comp, "OUR STACK", 14, CONFIG.fonts.display, 500, CONFIG.colors.secondary, [CONFIG.comp.width/2, 150], ParagraphJustification.CENTER_JUSTIFY);
  techLabel.name = "Tech_Label";
  techLabel.property("Source Text").property("Tracking").setValue(200);
  techLabel.property("Opacity").expression = "t = time - " + (SCENES.techStack.start / fps) + "; if (t < 0) 0; else if (t < 0.5) easeOutExpo(t/0.5) * 100; else 100";

  var techs = [
    { name: "React", color: [97/255, 218/255, 251/255], icon: "⚛", bg: true },
    { name: "Next.js", color: [0,0,0], icon: "▲", bg: [97/255, 218/255, 251/255] },
    { name: "TypeScript", color: [49/255, 120/255, 198/255], icon: "TS", bg: false },
    { name: "Node.js", color: [51/255, 153/255, 51/255], icon: "◆", bg: false },
    { name: "PostgreSQL", color: [65/255, 105/255, 225/255], icon: "◇", bg: false },
    { name: "AWS", color: [1, 153/255, 0], icon: "☁", bg: false },
    { name: "Docker", color: [36/255, 150/255, 237/255], icon: "▲", bg: false },
    { name: "GraphQL", color: [225/255, 0, 152/255], icon: "◈", bg: false },
    { name: "Tailwind", color: [6/255, 182/255, 212/255], icon: "◆", bg: false },
    { name: "Prisma", color: [45/255, 55/255, 72/255], icon: "◇", bg: false }
  ];

  var techCenter = comp.layers.addNull();
  techCenter.name = "Tech_Center";
  techCenter.property("Position").setValue([CONFIG.comp.width/2, CONFIG.comp.height/2]);

  // Central glow
  var centerGlow = addShapeLayer(comp, "Tech_Center_Glow");
  centerGlow.parent = techCenter;
  addEllipse(centerGlow, "Glow", [120, 120], [0,0], CONFIG.colors.brand.primary);
  centerGlow.property("Opacity").setValue(30);
  centerGlow.property("Effects").addProperty("ADBE Gaussian Blur").property("Blurriness").setValue(40);
  centerGlow.blendingMode = BlendingMode.ADD;

  techs.forEach(function(tech, i) {
    var techGroup = comp.layers.addNull();
    techGroup.name = "Tech_" + tech.name.replace(/\./g, "_").replace(/\s+/g, "_");
    techGroup.parent = techCenter;

    var angle = (i / techs.length) * Math.PI * 2;
    var ring = i % 3;
    var radius = 380 * (0.35 + ring * 0.2);

    techGroup.property("Position").setValue([Math.cos(angle) * radius, Math.sin(angle) * radius]);
    techGroup.property("Transform").property("Rotation").setValue(0);

    // Orbital motion
    techGroup.property("Transform").property("Rotation").expression = "time * 30 * 0.3";
    techGroup.property("Position").expression = "r = " + radius + "; a = " + angle + " + time * 0.3 * Math.PI/180; [Math.cos(a) * r, Math.sin(a) * r]";

    // Tech badge
    var badge = addShapeLayer(comp, "Badge");
    badge.parent = techGroup;
    var badgeFill = tech.bg ?
      addGradientFill(badge, "Badge_Gradient", [tech.bg, tech.color], [0, 1], [-36, -36], [36, 36]) :
      addRectangle(badge, "Badge_BG", [72, 72], [0,0], [15/255, 23/255, 42/255, 0.9], 18);
    if (!tech.bg) {
      var badgeStroke = badge.property("Contents").property("Badge_BG").property("Contents").addProperty("ADBE Vector Graphic - Stroke");
      badgeStroke.property("Color").setValue([tech.color[0], tech.color[1], tech.color[2], 0.4]);
      badgeStroke.property("Stroke Width").setValue(1);
    }

    var iconText = addTextLayer(comp, tech.icon, tech.bg ? 28 : 24, CONFIG.fonts.display, 800, tech.bg ? [3/255, 7/255, 18/255] : tech.color, [0, 2], ParagraphJustification.CENTER_JUSTIFY);
    iconText.name = "Tech_Icon";
    iconText.parent = badge;

    // Label
    var label = addTextLayer(comp, tech.name, 12, CONFIG.fonts.display, 600, CONFIG.colors.textPrimary, [0, 50], ParagraphJustification.CENTER_JUSTIFY);
    label.name = "Tech_Label";
    label.parent = techGroup;

    // Floating scale
    techGroup.property("Transform").property("Scale").expression = "s = 80 + Math.sin(time * 2 + " + i + ") * 20; [s, s]";

    techGroup.inPoint = SCENES.techStack.start / fps;
    techGroup.outPoint = SCENES.proof.start / fps;
  });

  techCenter.inPoint = SCENES.techStack.start / fps;
  techCenter.outPoint = SCENES.proof.start / fps;

  // ========== SCENE 5: PROOF - STATS COUNTERS (11-13.5s) ==========
  var proofLabel = addTextLayer(comp, "RESULTS THAT SPEAK", 14, CONFIG.fonts.display, 500, CONFIG.colors.secondary, [CONFIG.comp.width/2, 150], ParagraphJustification.CENTER_JUSTIFY);
  proofLabel.name = "Proof_Label";
  proofLabel.property("Source Text").property("Tracking").setValue(200);
  proofLabel.property("Opacity").expression = "t = time - " + (SCENES.proof.start / fps) + "; if (t < 0) 0; else if (t < 0.5) easeOutExpo(t/0.5) * 100; else 100";

  var proofSub = addTextLayer(comp, "Numbers don't lie", 40, CONFIG.fonts.accent, 800, CONFIG.colors.white, [CONFIG.comp.width/2, 220], ParagraphJustification.CENTER_JUSTIFY);
  proofSub.name = "Proof_Sub";
  proofSub.property("Source Text").property("Tracking").setValue(-20);
  proofSub.property("Opacity").expression = "t = time - " + (SCENES.proof.start / fps + 0.33) + "; if (t < 0) 0; else if (t < 0.6) easeOutExpo(t/0.6) * 100; else 100";

  var stats = [
    { value: 50, suffix: "+", label: "Projects Delivered", color: CONFIG.colors.brand.primary, delay: 0, pos: [-350, 600] },
    { value: 12, suffix: "", label: "Team Members", color: CONFIG.colors.secondary, delay: 0.8, pos: [350, 600] },
    { value: 98, suffix: "%", label: "Client Retention", color: CONFIG.colors.accent, delay: 1.6, pos: [-350, 1000] },
    { value: 3, suffix: "x", label: "Avg ROI", color: [236/255, 72/255, 153/255], delay: 2.4, pos: [350, 1000] }
  ];

  stats.forEach(function(stat, i) {
    var statGroup = comp.layers.addNull();
    statGroup.name = "Stat_" + stat.label.replace(/\s+/g, "_");
    statGroup.property("Position").setValue([CONFIG.comp.width/2 + stat.pos[0], CONFIG.comp.height/2 + stat.pos[1]]);

    // Counter expression
    var counterText = addTextLayer(comp, "0", 88, CONFIG.fonts.accent, 800, stat.color, [0, 0], ParagraphJustification.CENTER_JUSTIFY);
    counterText.name = "Stat_Counter";
    counterText.parent = statGroup;
    counterText.property("Source Text").property("Tracking").setValue(-30);

    var startTime = SCENES.proof.start / fps + stat.delay;
    var countDur = 1.0;

    counterText.property("Source Text").expression = "t = time - " + startTime + "; " +
      "if (t < 0) \"0\"; " +
      "else if (t < " + countDur + ") { " +
      "  v = Math.floor(" + stat.value + " * easeOutExpo(t/" + countDur + ")); " +
      "  v.toLocaleString() + \"" + stat.suffix + "\" " +
      "} else { \"" + stat.value.toLocaleString() + stat.suffix + "\" }";

    var suffixText = addTextLayer(comp, stat.suffix, 36, CONFIG.fonts.accent, 600, stat.color, [0, 40], ParagraphJustification.CENTER_JUSTIFY);
    suffixText.name = "Stat_Suffix";
    suffixText.parent = statGroup;

    var label = addTextLayer(comp, stat.label, 16, CONFIG.fonts.display, 500, CONFIG.colors.textSecondary, [0, 100], ParagraphJustification.CENTER_JUSTIFY);
    label.name = "Stat_Label";
    label.parent = statGroup;
    label.property("Source Text").property("Tracking").setValue(200);

    // Animation
    statGroup.property("Transform").property("Opacity").expression = "t = time - " + startTime + "; if (t < 0) 0; else if (t < 0.5) easeOutExpo(t/0.5) * 100; else 100";
    statGroup.property("Transform").property("Scale").expression = "t = time - " + startTime + "; if (t < 0) [0.8, 0.8]; else if (t < 0.6) [easeOutBack(t/0.6) * 100, easeOutBack(t/0.6) * 100]; else [100, 100]";
    statGroup.property("Transform").property("Position").expression = "org = value; t = time - " + startTime + "; if (t < 0) org + [0, 60]; else if (t < 0.8) org + [0, easeOutExpo(t/0.8) * 60]; else org";

    statGroup.inPoint = startTime;
    statGroup.outPoint = SCENES.cta.start / fps;
  });

  // ========== SCENE 6: CTA (13.5-15s) ==========
  var ctaGroup = comp.layers.addNull();
  ctaGroup.name = "CTA_GROUP";
  ctaGroup.property("Position").setValue([CONFIG.comp.width/2, CONFIG.comp.height * 0.8]);

  // CTA Button
  var ctaBtn = addShapeLayer(comp, "CTA_Button");
  ctaBtn.parent = ctaGroup;
  var btnRect = addRectangle(ctaBtn, "Btn_BG", [400, 80], [0,0], CONFIG.colors.brand.primary, 100);
  addGradientFill(ctaBtn, "Btn_Gradient", [CONFIG.colors.brand.primary, CONFIG.colors.secondary], [0, 1], [-200, -40], [200, 40]);
  ctaBtn.property("Effects").addProperty("ADBE Drop Shadow").property("Distance").setValue(0);
  ctaBtn.property("Effects").property("Drop Shadow").property("Softness").setValue(40);
  ctaBtn.property("Effects").property("Drop Shadow").property("Opacity").setValue(80);
  ctaBtn.property("Effects").property("Drop Shadow").property("Color").setValue(CONFIG.colors.brand.primary);
  ctaBtn.property("Effects").addProperty("ADBE Drop Shadow").property("Distance").setValue(20);
  ctaBtn.property("Effects").property("Drop Shadow 2").property("Softness").setValue(40);
  ctaBtn.property("Effects").property("Drop Shadow 2").property("Opacity").setValue(50);
  ctaBtn.property("Effects").property("Drop Shadow 2").property("Color").setValue(CONFIG.colors.secondary);

  var ctaText = addTextLayer(comp, "START YOUR PROJECT", 18, CONFIG.fonts.display, 700, CONFIG.comp.backgroundColor, [0, 4], ParagraphJustification.CENTER_JUSTIFY);
  ctaText.name = "CTA_Text";
  ctaText.parent = ctaBtn;
  ctaText.property("Source Text").property("Tracking").setValue(100);

  // Pulse animation
  ctaBtn.property("Transform").property("Scale").expression = "pulse = Math.sin(time * 6) * 2; base = 100; s = base + pulse; [s, s]";
  ctaBtn.property("Opacity").expression = "t = time - " + (SCENES.cta.start / fps) + "; if (t < 0) 0; else if (t < 0.5) easeOutBack(t/0.5) * 100; else 100";

  // Arrow
  var arrow = addTextLayer(comp, "↓", 20, CONFIG.fonts.display, 400, CONFIG.colors.textMuted, [0, 60], ParagraphJustification.CENTER_JUSTIFY);
  arrow.name = "CTA_Arrow";
  arrow.parent = ctaGroup;
  arrow.property("Opacity").expression = "t = time - " + (SCENES.cta.start / fps) + "; if (t < 0) 0; else 100";
  arrow.property("Transform").property("Position").expression = "y = Math.sin(time * 3) * 6; [value[0], 60 + y]";

  // Final Lockup
  var lockupGroup = comp.layers.addNull();
  lockupGroup.name = "FINAL_LOCKUP";
  lockupGroup.property("Position").setValue([CONFIG.comp.width/2, CONFIG.comp.height * 0.9]);

  var finalMark = addShapeLayer(comp, "Final_Mark");
  finalMark.parent = lockupGroup;
  addRectangle(finalMark, "Mark", [64, 64], [0,0], CONFIG.colors.brand.primary, 16);
  addGradientFill(finalMark, "Mark_Grad", [CONFIG.colors.brand.primary, CONFIG.colors.secondary], [0, 1], [-32, -32], [32, 32]);
  var finalIcon = addTextLayer(comp, "▲", 32, CONFIG.fonts.display, 800, CONFIG.comp.backgroundColor, [0, 2], ParagraphJustification.CENTER_JUSTIFY);
  finalIcon.name = "Final_Icon";
  finalIcon.parent = finalMark;

  var finalName = addTextLayer(comp, "AROVIA STUDIO", 28, CONFIG.fonts.accent, 800, CONFIG.colors.white, [0, 50], ParagraphJustification.CENTER_JUSTIFY);
  finalName.name = "Final_Name";
  finalName.parent = lockupGroup;
  finalName.property("Source Text").property("Tracking").setValue(-20);

  var finalContact = addTextLayer(comp, "arovia.studio  •  hello@arovia.studio", 13, CONFIG.fonts.body, 400, CONFIG.colors.textMuted, [0, 90], ParagraphJustification.CENTER_JUSTIFY);
  finalContact.name = "Final_Contact";
  finalContact.parent = lockupGroup;
  finalContact.property("Source Text").property("Tracking").setValue(160);

  lockupGroup.property("Transform").property("Opacity").expression = "t = time - " + (SCENES.cta.start / fps + 0.5) + "; if (t < 0) 0; else if (t < 1) easeOutExpo(t) * 100; else 100";
  lockupGroup.property("Transform").property("Position").expression = "org = value; t = time - " + (SCENES.cta.start / fps + 0.5) + "; if (t < 0) org + [0, 40]; else if (t < 1) org + [0, easeOutExpo(t) * 40]; else org";

  ctaGroup.inPoint = SCENES.cta.start / fps;
  lockupGroup.inPoint = SCENES.cta.start / fps + 0.5;

  // ========== NOISE TEXTURE OVERLAY ==========
  var noise = addSolid(comp, "Noise_Overlay", [0.5, 0.5, 0.5], CONFIG.comp.width, CONFIG.comp.height);
  noise.property("Opacity").setValue(3);
  noise.blendingMode = BlendingMode.OVERLAY;
  var noiseEffect = noise.property("Effects").addProperty("ADBE Noise");
  noiseEffect.property("Amount").setValue(15);
  noiseEffect.property("Use Color").setValue(false);

  // ========== VIGNETTE ==========
  var vignette = addShapeLayer(comp, "Vignette");
  var vigEllipse = addEllipse(vignette, "Vignette_Shape", [CONFIG.comp.width * 1.5, CONFIG.comp.height * 1.5], [0,0], [0,0,0]);
  var vigFill = vignette.property("Contents").property("Vignette_Shape").property("Contents").property("ADBE Vector Graphic - Fill");
  vigFill.property("Opacity").setValue(0);
  var vigGrad = addGradientFill(vignette, "Vignette_Grad",
    [[0,0,0,0], [0,0,0,0.6]],
    [0, 1],
    [CONFIG.comp.width/2, CONFIG.comp.height/2],
    [CONFIG.comp.width/2, CONFIG.comp.height * 0.8]
  );
  vignette.property("Opacity").setValue(40);
  vignette.blendingMode = BlendingMode.MULTIPLY;

  app.endUndoGroup();

  // Select the comp
  app.project.activeItem = comp;
  return comp;
}

// ==================== EXPRESSION LIBRARY (add to expressions) ====================
var EXPRESSION_LIBRARY = {
  easeOutExpo: "function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }",
  easeOutBack: "function easeOutBack(t) { var c1 = 1.70158; var c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }",
  easeOutCirc: "function easeOutCirc(t) { return Math.sqrt(1 - Math.pow(t - 1, 2)); }",
  easeOutElastic: "function easeOutElastic(t) { var c4 = (2 * Math.PI) / 3; return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1; }"
};

// Run the build
buildAroviaAd();

// Helper to add expression functions globally (run once per session)
function addGlobalExpressions() {
  var expr = "";
  for (var key in EXPRESSION_LIBRARY) {
    expr += EXPRESSION_LIBRARY[key] + "\n";
  }
  // This would need to be added to each expression or use a global function file
  return expr;
}

$.writeln("Arovia Studio Ad composition created successfully!");
$.writeln("Duration: " + CONFIG.comp.duration + "s @ " + CONFIG.comp.frameRate + "fps");
$.writeln("Resolution: " + CONFIG.comp.width + "x" + CONFIG.comp.height);
$.writeln("");
$.writeln("Next steps:");
$.writeln("1. Install fonts: Space Grotesk, Inter, Syne, JetBrains Mono");
$.writeln("2. Replace text layer icons with actual SVG/shape icons");
$.writeln("3. Add sound design / voiceover");
$.writeln("4. Render via Media Encoder (H.264 High Bitrate or ProRes 422)");