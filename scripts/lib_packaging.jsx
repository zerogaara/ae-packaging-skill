// ============================================================================
// lib_packaging.jsx (v1.5) — Reusable ES3 ExtendScript Library for AE Packaging
// Load via run_jsx: libraries: ["<abs>/ae-packaging/scripts/lib_packaging.jsx"]
// Declarations ONLY (no top-level side effects). Pure ES3 (no let/const/=>).
// ============================================================================

// --- Color & Font Utilities -------------------------------------------------

/** Convert "#rrggbb" (or "rrggbb") to AE [r, g, b] 0..1 array. */
function pkgHex(s) {
  var h = s.charAt(0) === "#" ? s.slice(1) : s;
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255
  ];
}

/** Convert "#rrggbb" to AE [r, g, b, 1] 0..1 array (for effect colors). */
function pkgHex4(s) {
  var c = pkgHex(s);
  return [c[0], c[1], c[2], 1];
}

/**
 * Probe installed fonts in After Effects (AE 24+).
 * candidates: array of [familyName, styleName] pairs.
 * Returns map: { "Family / Style": postScriptName | null }.
 */
function pkgProbeFonts(candidates) {
  var out = {};
  for (var i = 0; i < candidates.length; i++) {
    var fam = candidates[i][0];
    var sty = candidates[i][1];
    var found = app.fonts.getFontsByFamilyNameAndStyleName(fam, sty);
    out[fam + " / " + sty] = (found && found.length > 0) ? found[0].postScriptName : null;
  }
  return out;
}

// --- Master Controls & Color Skinning ---------------------------------------

/**
 * Create an identity Master Controller Null (anchorPoint == position == [px, py]).
 * Parenting children to it keeps exact comp coordinates while centering the pivot.
 */
function pkgIdentityCtrl(compId, name, px, py, labelColor) {
  var ctrl = OPS.create_null_layer({ compId: compId, name: name });
  OPS.set_transform({
    compId: compId,
    layerId: ctrl.id,
    properties: {
      anchorPoint: [px, py],
      position: [px, py],
      scale: [100, 100],
      rotation: 0
    }
  });
  OPS.set_layer({
    compId: compId,
    layerId: ctrl.id,
    label: (labelColor !== undefined) ? labelColor : 11
  });
  return ctrl.id;
}

/** Add a named ADBE Slider Control and set its initial value. Returns effect index. */
function pkgAddSlider(compId, layerId, sliderName, initialValue) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Slider Control" });
  var lyr = layerById(compId, layerId);
  lyr.property("ADBE Effect Parade").property(fx.index).name = sliderName;
  OPS.set_effect_param({
    compId: compId, layerId: layerId, effectIndex: fx.index,
    paramMatchName: "ADBE Slider Control-0001", value: initialValue
  });
  return fx.index;
}

/** Add a named ADBE Point Control and set its initial [x, y]. Returns effect index. */
function pkgAddPointCtrl(compId, layerId, pointName, initPt) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Point Control" });
  var lyr = layerById(compId, layerId);
  lyr.property("ADBE Effect Parade").property(fx.index).name = pointName;
  OPS.set_effect_param({
    compId: compId, layerId: layerId, effectIndex: fx.index,
    paramMatchName: "ADBE Point Control-0001", value: initPt
  });
  return fx.index;
}

/** Add a named ADBE Color Control and set its initial hex color. Returns effect index. */
function pkgAddColor(compId, layerId, colorName, hexColor) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Color Control" });
  var lyr = layerById(compId, layerId);
  lyr.property("ADBE Effect Parade").property(fx.index).name = colorName;
  OPS.set_effect_param({
    compId: compId, layerId: layerId, effectIndex: fx.index,
    paramMatchName: "ADBE Color Control-0001", value: pkgHex4(hexColor)
  });
  return fx.index;
}

/** Add a named ADBE Checkbox Control and set its initial state (0 or 1). Returns effect index. */
function pkgAddCheckbox(compId, layerId, boxName, checked) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Checkbox Control" });
  var lyr = layerById(compId, layerId);
  lyr.property("ADBE Effect Parade").property(fx.index).name = boxName;
  OPS.set_effect_param({
    compId: compId, layerId: layerId, effectIndex: fx.index,
    paramMatchName: "ADBE Checkbox Control-0001", value: checked ? 1 : 0
  });
  return fx.index;
}

/**
 * Wire any color property (shape fill/stroke, ramp color stop, ADBE Fill, etc.) to a master Color Control.
 * lightnessShift: optional float (-1..+1), e.g. +0.14 for metallic highlight or -0.14 for shade.
 */
function pkgLinkColor(compId, layerId, propPath, ctrlName, colorEffectName, lightnessShift) {
  var shift = (lightnessShift !== undefined) ? lightnessShift : 0;
  var expr;
  if (shift === 0) {
    expr = 'thisComp.layer("' + ctrlName + '").effect("' + colorEffectName + '")("Color");';
  } else {
    expr =
      'var c = thisComp.layer("' + ctrlName + '").effect("' + colorEffectName + '")("Color");\n' +
      'var h = rgbToHsl(c);\n' +
      'h[2] = clamp(h[2] + (' + shift + '), 0, 1);\n' +
      'hslToRgb(h);';
  }
  return OPS.set_expression({ compId: compId, layerId: layerId, propertyPath: propPath, expression: expr });
}

// --- Verified Effect, Tactile & Optical Helpers -----------------------------

/** Add ADBE Gaussian Blur 2 with Repeat Edge Pixels turned OFF (clean feathering). */
function pkgAddCleanBlur(compId, layerId, blurriness) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Gaussian Blur 2" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Gaussian Blur 2-0001", value: blurriness });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Gaussian Blur 2-0003", value: 0 });
  return fx.index;
}

/** Add a 2-point Gradient Ramp effect using hex colors. */
function pkgAddRamp(compId, layerId, pStart, hexStart, pEnd, hexEnd) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Ramp" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Ramp-0001", value: pStart });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Ramp-0002", value: pkgHex4(hexStart) });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Ramp-0003", value: pEnd });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Ramp-0004", value: pkgHex4(hexEnd) });
  return fx.index;
}

/** [G03/T17] Add Gooey Liquid Metaball / Ink-Melt pass (Gaussian Blur + Simple Choker). */
function pkgAddGooeyPass(compId, layerId, blurPx, chokePx) {
  var bIdx = pkgAddCleanBlur(compId, layerId, (blurPx !== undefined) ? blurPx : 16);
  var cFx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Simple Choker" });
  OPS.set_effect_param({
    compId: compId, layerId: layerId, effectIndex: cFx.index,
    paramMatchName: "ADBE Simple Choker-0002", value: (chokePx !== undefined) ? chokePx : 12
  });
  return { blurIndex: bIdx, chokeIndex: cFx.index };
}

/** [G04] Add Hand-Drawn Line Boil (Turbulent Displace + posterizeTime on Random Seed). */
function pkgAddBoilLine(compId, layerId, amount, size, fps) {
  var rate = (fps !== undefined) ? fps : 8;
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Turbulent Displace" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Turbulent Displace-0002", value: (amount !== undefined) ? amount : 8 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Turbulent Displace-0003", value: (size !== undefined) ? size : 22 });
  OPS.set_expression({
    compId: compId, layerId: layerId,
    propertyPath: ["Effects", fx.index, "ADBE Turbulent Displace-0010"],
    expression: 'posterizeTime(' + rate + '); time * 100;'
  });
  return fx.index;
}

/** [G08] Add Tactile Paper/Stamp Tooth Edge (ADBE Roughen Edges). */
function pkgAddTactileEdge(compId, layerId, border, sharpness, scale) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Roughen Edges" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Roughen Edges-0002", value: (border !== undefined) ? border : 2.5 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Roughen Edges-0003", value: (sharpness !== undefined) ? sharpness : 4.5 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Roughen Edges-0005", value: (scale !== undefined) ? scale : 35 });
  return fx.index;
}

/** [T08] Add Stop-Motion Frame Quantization (ADBE Posterize Time). */
function pkgAddPosterizeStep(compId, layerId, fps) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Posterize Time" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Posterize Time-0001", value: (fps !== undefined) ? fps : 12 });
  return fx.index;
}

/** [T11] Add Elastic Stretch-Snap Reveal (CC Scale Wipe, animated maxStretch -> 0). */
function pkgAddStretchWipe(compId, layerId, centerPt, directionDeg, maxStretch, tIn0, tIn1, outLead, outDur) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "CC Scale Wipe" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Scale Wipe-0002", value: centerPt });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Scale Wipe-0003", value: (directionDeg !== undefined) ? directionDeg : 90 });
  var stretch = (maxStretch !== undefined) ? maxStretch : 220;
  var ol = (outLead !== undefined) ? outLead : 0.72;
  var od = (outDur !== undefined) ? outDur : 0.28;
  OPS.set_expression({
    compId: compId, layerId: layerId,
    propertyPath: ["Effects", fx.index, "CC Scale Wipe-0001"],
    expression: pkgResponsiveScalarExpr(tIn0 || 0.0, tIn1 || 0.34, ol, od, stretch, 0, stretch, 4, 3)
  });
  return fx.index;
}

/** [G15] Add Gentle Kinetic Silk/Flag Wave Warp (ADBE Wave Warp). */
function pkgAddWaveWarp(compId, layerId, heightPx, widthPx, dirDeg, speed, pinning) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Wave Warp" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Wave Warp-0002", value: (heightPx !== undefined) ? heightPx : 6 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Wave Warp-0003", value: (widthPx !== undefined) ? widthPx : 180 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Wave Warp-0004", value: (dirDeg !== undefined) ? dirDeg : 90 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Wave Warp-0005", value: (speed !== undefined) ? speed : 0.8 });
  if (pinning !== undefined) {
    OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Wave Warp-0006", value: pinning });
  }
  return fx.index;
}

/** [O01] Add Subtle Monochrome Analog Film Grain / Risograph Print Texture (ADBE Noise). */
function pkgAddFilmGrain(compId, layerId, amountPct) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Noise" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Noise-0001", value: (amountPct !== undefined) ? amountPct : 4.5 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Noise-0002", value: 0 }); // Monochrome
  return fx.index;
}

// --- Procedural Shape Operator Helpers --------------------------------------

/** [G11] Add Concentric Offset Paths Ripple to a shape group (parentPath ends in "Contents"). */
function pkgAddOffsetRipple(compId, layerId, parentPath, copies, amount, copyOffset) {
  var grp = walkProperty(layerById(compId, layerId), parentPath);
  var op = grp.addProperty("ADBE Vector Filter - Offset");
  op.property("ADBE Vector Offset Amount").setValue((amount !== undefined) ? amount : 0);
  op.property("ADBE Vector Offset Copies").setValue((copies !== undefined) ? copies : 3);
  op.property("ADBE Vector Offset Copy Offset").setValue((copyOffset !== undefined) ? copyOffset : 14);
  return op.name;
}

/** [G13] Add Pucker & Bloat operator to a shape group (positive = petal bloom, negative = starburst). */
function pkgAddPuckerBloat(compId, layerId, parentPath, amount) {
  var grp = walkProperty(layerById(compId, layerId), parentPath);
  var op = grp.addProperty("ADBE Vector Filter - PB");
  op.property("ADBE Vector PuckerBloat Amount").setValue((amount !== undefined) ? amount : 35);
  return op.name;
}

/** [G14] Add Wiggle Paths (hand-sketched living line) operator to a shape group. */
function pkgAddWigglePath(compId, layerId, parentPath, size, detail, wigglesPerSec) {
  var grp = walkProperty(layerById(compId, layerId), parentPath);
  var op = grp.addProperty("ADBE Vector Filter - Roughen");
  op.property("ADBE Vector Roughen Size").setValue((size !== undefined) ? size : 4);
  op.property("ADBE Vector Roughen Detail").setValue((detail !== undefined) ? detail : 8);
  op.property("ADBE Vector Temporal Freq").setValue((wigglesPerSec !== undefined) ? wigglesPerSec : 6);
  return op.name;
}

// --- Backdrop & Clip Mattes -------------------------------------------------

/**
 * Create a locked dual-mode Guide Layer backdrop (visible in AE viewer, transparent on render).
 * Preview Mode Slider: 0 = Custom/Dark Studio, 1 = Bright Daylight Footage, 2 = Mid Neutral.
 */
function pkgGuideBackdrop(compId, width, height, hexTopLeft, hexBotRight, initialMode) {
  var w = width || 1920;
  var h = height || 1080;
  var darkA = pkgHex4(hexTopLeft || "#20242E");
  var darkB = pkgHex4(hexBotRight || "#0B0D11");

  var bg = OPS.create_shape_layer({ compId: compId, name: "BG_Preview_Guide" });
  OPS.add_shape_content({ compId: compId, layerId: bg.id, content: { type: "group", name: "Canvas" } });
  OPS.add_shape_content({
    compId: compId, layerId: bg.id, parentGroupPath: ["Contents", "Canvas", "Contents"],
    content: { type: "rect", name: "Rect", size: [w, h], position: [w / 2, h / 2] }
  });
  OPS.add_shape_content({
    compId: compId, layerId: bg.id, parentGroupPath: ["Contents", "Canvas", "Contents"],
    content: { type: "fill", name: "Fill", color: pkgHex(hexTopLeft || "#1A1D24") }
  });
  pkgAddSlider(compId, bg.id, "Preview Mode", (initialMode !== undefined) ? initialMode : 0);
  var rampIdx = pkgAddRamp(
    compId, bg.id,
    [w * 0.16, h * 0.15], hexTopLeft || "#20242E",
    [w * 0.88, h * 0.94], hexBotRight || "#0B0D11"
  );

  var exprStart =
    'var m = Math.round(effect("Preview Mode")("Slider"));\n' +
    'if (m === 1) [0.933, 0.949, 0.965, 1];\n' +
    'else if (m === 2) [0.400, 0.427, 0.471, 1];\n' +
    'else [' + darkA[0].toFixed(4) + ', ' + darkA[1].toFixed(4) + ', ' + darkA[2].toFixed(4) + ', 1];';
  var exprEnd =
    'var m = Math.round(effect("Preview Mode")("Slider"));\n' +
    'if (m === 1) [0.812, 0.843, 0.878, 1];\n' +
    'else if (m === 2) [0.278, 0.302, 0.337, 1];\n' +
    'else [' + darkB[0].toFixed(4) + ', ' + darkB[1].toFixed(4) + ', ' + darkB[2].toFixed(4) + ', 1];';

  OPS.set_expression({ compId: compId, layerId: bg.id, propertyPath: ["Effects", rampIdx, "ADBE Ramp-0002"], expression: exprStart });
  OPS.set_expression({ compId: compId, layerId: bg.id, propertyPath: ["Effects", rampIdx, "ADBE Ramp-0004"], expression: exprEnd });
  OPS.set_layer({ compId: compId, layerId: bg.id, guideLayer: true, locked: true, label: 0 });
  return bg.id;
}

/** Create a clean rectangular Alpha Track Matte layer and attach it to targetLayerId. */
function pkgAttachClipMatte(compId, targetLayerId, matteName, centerX, centerY, width, height, parentId) {
  var m = OPS.create_shape_layer({ compId: compId, name: matteName });
  OPS.add_shape_content({ compId: compId, layerId: m.id, content: { type: "group", name: "Clip" } });
  OPS.add_shape_content({
    compId: compId, layerId: m.id, parentGroupPath: ["Contents", "Clip", "Contents"],
    content: { type: "rect", name: "Rect", size: [width, height], position: [centerX, centerY] }
  });
  OPS.add_shape_content({
    compId: compId, layerId: m.id, parentGroupPath: ["Contents", "Clip", "Contents"],
    content: { type: "fill", name: "Fill", color: [1, 1, 1] }
  });
  if (parentId) {
    OPS.parent_layer({ compId: compId, layerId: m.id, parentLayerId: parentId, preserveTransform: true });
  }
  OPS.set_layer({ compId: compId, layerId: targetLayerId, trackMatte: { type: "ALPHA", layerId: m.id } });
  OPS.set_layer({ compId: compId, layerId: m.id, label: 13 });
  return m.id;
}

// --- Timing, Easing & Secondary Physics Expressions -------------------------

/** Key a 4-key IN -> HOLD -> OUT curve with commercial asymmetric easing and zero hold drift. */
function pkgKeyInHoldOut(compId, layerId, propPath, tIn0, tIn1, tOut0, tOut1, valOff, valOn, valExit, easeOpts) {
  var exitVal = (valExit !== undefined) ? valExit : valOff;
  var e = easeOpts || {};
  var inOutInf = (e.inOut !== undefined) ? e.inOut : 16;
  var inInInf  = (e.inIn  !== undefined) ? e.inIn  : 88;
  var outOutInf = (e.outOut !== undefined) ? e.outOut : 78;
  var outInInf  = (e.outIn  !== undefined) ? e.outIn  : 22;

  OPS.add_keyframe({ compId: compId, layerId: layerId, propertyPath: propPath, time: tIn0, value: valOff });
  OPS.add_keyframe({ compId: compId, layerId: layerId, propertyPath: propPath, time: tIn1, value: valOn });
  OPS.add_keyframe({ compId: compId, layerId: layerId, propertyPath: propPath, time: tOut0, value: valOn });
  OPS.add_keyframe({ compId: compId, layerId: layerId, propertyPath: propPath, time: tOut1, value: exitVal });

  OPS.set_temporal_ease({ compId: compId, layerId: layerId, propertyPath: propPath, keyIndex: 1, easeOut: { influence: inOutInf, speed: 0 } });
  OPS.set_temporal_ease({ compId: compId, layerId: layerId, propertyPath: propPath, keyIndex: 2, easeIn: { influence: inInInf, speed: 0 } });
  OPS.set_interpolation({ compId: compId, layerId: layerId, propertyPath: propPath, keyIndex: 2, "in": "bezier", "out": "hold" });
  OPS.set_interpolation({ compId: compId, layerId: layerId, propertyPath: propPath, keyIndex: 3, "in": "hold", "out": "bezier" });
  OPS.set_temporal_ease({ compId: compId, layerId: layerId, propertyPath: propPath, keyIndex: 3, easeOut: { influence: outOutInf, speed: 0 } });
  OPS.set_temporal_ease({ compId: compId, layerId: layerId, propertyPath: propPath, keyIndex: 4, easeIn: { influence: outInInf, speed: 0 } });
}

/** Duration-responsive IN -> HOLD -> OUT expression for a 1D scalar property. */
function pkgResponsiveScalarExpr(tIn0, tIn1, outLeadFromEnd, outDur, valOff, valOn, valExit, inPow, outPow) {
  var exitV = (valExit !== undefined) ? valExit : valOff;
  var pIn = (inPow !== undefined) ? inPow : 4;
  var pOut = (outPow !== undefined) ? outPow : 3;
  return [
    'var tIn0 = ' + tIn0 + ', tIn1 = ' + tIn1 + ';',
    'var tOut0 = Math.max(tIn1 + 0.1, thisComp.duration - (' + outLeadFromEnd + '));',
    'var tOut1 = tOut0 + (' + outDur + ');',
    'var vOff = ' + valOff + ', vOn = ' + valOn + ', vExit = ' + exitV + ';',
    'if (time <= tIn0) { vOff; }',
    'else if (time < tIn1) {',
    '  var u = clamp((time - tIn0) / Math.max(0.001, tIn1 - tIn0), 0, 1);',
    '  var e = 1 - Math.pow(1 - u, ' + pIn + ');',
    '  vOff + (vOn - vOff) * e;',
    '} else if (time <= tOut0) { vOn; }',
    'else if (time < tOut1) {',
    '  var u2 = clamp((time - tOut0) / Math.max(0.001, tOut1 - tOut0), 0, 1);',
    '  var e2 = Math.pow(u2, ' + pOut + ');',
    '  vOn + (vExit - vOn) * e2;',
    '} else { vExit; }'
  ].join('\n');
}

/** Duration-responsive IN -> HOLD -> OUT expression for a 2D vector [x, y] property. */
function pkgResponsiveVec2Expr(tIn0, tIn1, outLeadFromEnd, outDur, vecOff, vecOn, vecExit, inPow, outPow) {
  var exitV = (vecExit !== undefined) ? vecExit : vecOff;
  var pIn = (inPow !== undefined) ? inPow : 4;
  var pOut = (outPow !== undefined) ? outPow : 3;
  return [
    'var tIn0 = ' + tIn0 + ', tIn1 = ' + tIn1 + ';',
    'var tOut0 = Math.max(tIn1 + 0.1, thisComp.duration - (' + outLeadFromEnd + '));',
    'var tOut1 = tOut0 + (' + outDur + ');',
    'var vOff = [' + vecOff[0] + ', ' + vecOff[1] + '];',
    'var vOn = [' + vecOn[0] + ', ' + vecOn[1] + '];',
    'var vExit = [' + exitV[0] + ', ' + exitV[1] + '];',
    'if (time <= tIn0) { vOff; }',
    'else if (time < tIn1) {',
    '  var u = clamp((time - tIn0) / Math.max(0.001, tIn1 - tIn0), 0, 1);',
    '  var e = 1 - Math.pow(1 - u, ' + pIn + ');',
    '  [vOff[0] + (vOn[0] - vOff[0]) * e, vOff[1] + (vOn[1] - vOff[1]) * e];',
    '} else if (time <= tOut0) { vOn; }',
    'else if (time < tOut1) {',
    '  var u2 = clamp((time - tOut0) / Math.max(0.001, tOut1 - tOut0), 0, 1);',
    '  var e2 = Math.pow(u2, ' + pOut + ');',
    '  [vOn[0] + (vExit[0] - vOn[0]) * e2, vOn[1] + (vExit[1] - vOn[1]) * e2];',
    '} else { vExit; }'
  ].join('\n');
}

/** [G05] Tightly damped harmonic micro-spring Scale expression. */
function pkgDampedSpringScaleExpr(tStart, outLeadFromEnd, outDur, overshootPct, freq, decay) {
  var ts = (tStart !== undefined) ? tStart : 0;
  var ol = (outLeadFromEnd !== undefined) ? outLeadFromEnd : 0.36;
  var od = (outDur !== undefined) ? outDur : 0.22;
  var ov = (overshootPct !== undefined) ? overshootPct : 16;
  var fq = (freq !== undefined) ? freq : 26;
  var dc = (decay !== undefined) ? decay : 14;
  return [
    'var tS = ' + ts + ';',
    'var tOut0 = Math.max(tS + 0.45, thisComp.duration - (' + ol + '));',
    'var tOut1 = tOut0 + (' + od + ');',
    'var dt = time - tS;',
    'if (dt <= 0) [0, 0];',
    'else if (dt < 0.36) {',
    '  var u = clamp(dt / 0.14, 0, 1);',
    '  var base = 100 * (1 - Math.pow(1 - u, 3));',
    '  var over = (dt > 0.08) ? (' + ov + ' * Math.sin((dt - 0.08) * ' + fq + ') * Math.exp(-(dt - 0.08) * ' + dc + ')) : 0;',
    '  var s = Math.max(0, base + over);',
    '  [s, s];',
    '} else if (time <= tOut0) [100, 100];',
    'else if (time < tOut1) { var u2 = clamp((time - tOut0) / Math.max(0.001, ' + od + '), 0, 1); var s2 = 100 * (1 - Math.pow(u2, 3)); [s2, s2]; }',
    'else [0, 0];'
  ].join('\n');
}

/** [P01] Follow-Through Delay Chain expression (`valueAtTime` trailing a master layer). */
function pkgFollowDelayExpr(masterLayerName, transformProp, delaySec, stepIndex) {
  var prop = transformProp || "position";
  var d = (delaySec !== undefined) ? delaySec : 0.045;
  var idx = (stepIndex !== undefined) ? stepIndex : 1;
  return 'thisComp.layer("' + masterLayerName + '").transform.' + prop + '.valueAtTime(time - (' + (d * idx) + '));';
}

/** [P02] Velocity-Driven Inertial Bounce expression (attach over LINEAR arrival keyframes!). */
function pkgInertialBounceExpr(amp, freq, decay) {
  var a = (amp !== undefined) ? amp : 0.06;
  var f = (freq !== undefined) ? freq : 2.2;
  var d = (decay !== undefined) ? decay : 5.0;
  return [
    'var amp = ' + a + ', freq = ' + f + ', decay = ' + d + ';',
    'var n = 0;',
    'if (numKeys > 0) { n = nearestKey(time).index; if (key(n).time > time) n--; }',
    'var t = (n === 0) ? 0 : (time - key(n).time);',
    'if (n > 0 && t < 3.0) {',
    '  var v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);',
    '  value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t);',
    '} else { value; }'
  ].join('\n');
}

/** [P03] Velocity-Driven Squash & Stretch expression (attach to Scale on moving layer). */
function pkgVelocitySquashExpr(maxStretchPct, sensitivity) {
  var mx = (maxStretchPct !== undefined) ? maxStretchPct : 16;
  var sens = (sensitivity !== undefined) ? sensitivity : 0.015;
  return [
    'var sp = transform.position.speed;',
    'var amt = clamp(sp * ' + sens + ', 0, ' + mx + ');',
    '[value[0] + amt, Math.max(10, value[1] - amt)];'
  ].join('\n');
}

/** [P04] Hanging Pendulum Swing Inertia expression (attach to Rotation, anchor at top hinge). */
function pkgPendulumSwingExpr(tStart, ampDeg, freq, decay) {
  var ts = (tStart !== undefined) ? tStart : 0.0;
  var am = (ampDeg !== undefined) ? ampDeg : 16;
  var fq = (freq !== undefined) ? freq : 1.5;
  var dc = (decay !== undefined) ? decay : 2.8;
  return [
    'var dt = time - (' + ts + ');',
    'if (dt <= 0) value;',
    'else value + (' + am + ') * Math.sin((' + fq + ') * dt * 2 * Math.PI) / Math.exp((' + dc + ') * dt);'
  ].join('\n');
}

// --- Kinetic Text Primitive Builders ----------------------------------------

/** [T01] Add Cinema Optical Rack-Focus Per-Character Animator (Blur + Opacity + Lift + Tracking). */
function pkgAddRackFocusAnimator(compId, layerId, blurPx, liftPx, trackPx, tIn0, tIn1, outLead, outDur) {
  var dom = layerById(compId, layerId);
  var anim = dom.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
  anim.name = "RackFocusWave";
  var props = anim.property("ADBE Text Animator Properties");
  var b = (blurPx !== undefined) ? blurPx : 14;
  props.addProperty("ADBE Text Blur").setValue([b, b]);
  props.addProperty("ADBE Text Opacity").setValue(0);
  if (liftPx) props.addProperty("ADBE Text Position 3D").setValue([0, liftPx, 0]);
  if (trackPx) props.addProperty("ADBE Text Tracking Amount").setValue(trackPx);
  var sel = anim.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
  var adv = sel.property("ADBE Text Range Advanced");
  adv.property("ADBE Text Range Shape").setValue(2); // 2 = Ramp Up
  adv.property("ADBE Text Levels Max Ease").setValue(80);
  adv.property("ADBE Text Levels Min Ease").setValue(20);
  sel.property("ADBE Text Percent Offset").expression = pkgResponsiveScalarExpr(tIn0, tIn1, outLead, outDur, -100, 100, -100, 3, 2);
  return anim.name;
}

/** [T02] Add Crisp Per-Character Ink Wave Animator (Lift + Opacity + Micro-Tracking Settle). */
function pkgAddCharWaveAnimator(compId, layerId, liftPx, trackPx, tIn0, tIn1, outLead, outDur) {
  var dom = layerById(compId, layerId);
  var anim = dom.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
  anim.name = "CharInkWave";
  var props = anim.property("ADBE Text Animator Properties");
  props.addProperty("ADBE Text Position 3D").setValue([0, (liftPx !== undefined) ? liftPx : 12, 0]);
  props.addProperty("ADBE Text Opacity").setValue(0);
  if (trackPx) props.addProperty("ADBE Text Tracking Amount").setValue(trackPx);
  var sel = anim.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
  var adv = sel.property("ADBE Text Range Advanced");
  adv.property("ADBE Text Range Shape").setValue(2); // 2 = Ramp Up
  adv.property("ADBE Text Levels Max Ease").setValue(85);
  adv.property("ADBE Text Levels Min Ease").setValue(15);
  sel.property("ADBE Text Percent Offset").expression = pkgResponsiveScalarExpr(tIn0, tIn1, outLead, outDur, -100, 100, -100, 3, 2);
  return anim.name;
}

/** [T03] Add Expression Selector Elastic Physics Animator (per-character `textIndex` overshoot). */
function pkgAddElasticTextAnimator(compId, layerId, propType, startVal, tStart, freq, decay, charDelay, dur) {
  var dom = layerById(compId, layerId);
  var anim = dom.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
  anim.name = "ElasticPop";
  var props = anim.property("ADBE Text Animator Properties");
  if (propType === "position") {
    props.addProperty("ADBE Text Position 3D").setValue(startVal || [0, 32, 0]);
  } else {
    props.addProperty("ADBE Text Scale 3D").setValue(startVal || [0, 0, 100]);
  }
  props.addProperty("ADBE Text Opacity").setValue(0);

  var exprSel = anim.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
  var ts = (tStart !== undefined) ? tStart : 0.10;
  var fq = (freq !== undefined) ? freq : 2.2;
  var dc = (decay !== undefined) ? decay : 5.5;
  var dl = (charDelay !== undefined) ? charDelay : 0.035;
  var dr = (dur !== undefined) ? dur : 0.14;

  exprSel.property("ADBE Text Expressible Amount").expression = [
    'var freq = ' + fq + ', decay = ' + dc + ', delay = ' + dl + ', dur = ' + dr + ';',
    'var myDelay = (textIndex - 1) * delay;',
    'var t = time - (' + ts + ' + myDelay);',
    'if (t <= 0) { 100; }',
    'else if (t < dur) { linear(t, 0, dur, 100, 0); }',
    'else {',
    '  var amp = -100 / dur;',
    '  var w = freq * Math.PI * 2;',
    '  amp * (Math.sin((t - dur) * w) / Math.exp(decay * (t - dur)) / w);',
    '}'
  ].join('\n');
  return anim.name;
}

/** [T12] Add Organic Independent Float/Jitter Text Animator (ADBE Text Wiggly Selector). */
function pkgAddWigglyTextAnimator(compId, layerId, posAmpVec3, rotAmpDeg, wigglesPerSec, correlationPct) {
  var dom = layerById(compId, layerId);
  var anim = dom.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
  anim.name = "WigglyFloat";
  var props = anim.property("ADBE Text Animator Properties");
  if (posAmpVec3) props.addProperty("ADBE Text Position 3D").setValue(posAmpVec3);
  if (rotAmpDeg) props.addProperty("ADBE Text Rotation").setValue(rotAmpDeg);
  var ws = anim.property("ADBE Text Selectors").addProperty("ADBE Text Wiggly Selector");
  ws.property("ADBE Text Temporal Freq").setValue((wigglesPerSec !== undefined) ? wigglesPerSec : 1.2);
  ws.property("ADBE Text Character Correlation").setValue((correlationPct !== undefined) ? correlationPct : 45);
  return anim.name;
}

/** [T07] Build a Source Text cryptographic cipher-to-truth decode expression. */
function pkgCipherTextExpr(targetText, tStart, dur, charset) {
  var safeStr = targetText.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  var pool = charset || "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-:#";
  var ts = (tStart !== undefined) ? tStart : 0.16;
  var dr = (dur !== undefined) ? dur : 0.65;
  return [
    'var target = "' + safeStr + '";',
    'var pool = "' + pool + '";',
    'var u = clamp((time - (' + ts + ')) / Math.max(0.01, ' + dr + '), 0, 1);',
    'if (u <= 0) { ""; }',
    'else if (u >= 1) { target; }',
    'else {',
    '  seedRandom(Math.floor(time * 24), true);',
    '  var locked = Math.floor(u * target.length);',
    '  var visLen = Math.min(target.length, locked + 4);',
    '  var out = "";',
    '  for (var i = 0; i < visLen; i++) {',
    '    if (i < locked || target.charAt(i) === " ") { out += target.charAt(i); }',
    '    else { out += pool.charAt(Math.floor(random(pool.length))); }',
    '  }',
    '  out;',
    '}'
  ].join('\n');
}

// --- Auto-Sizing & QA Stress Test Helpers -----------------------------------

/** Build a jitter-free sourceRectAtTime() width header expression with optional maxWidth clamp. */
function pkgAutoWidthHeader(ctrlName, textSpecs, leftPad, minWidth, tRef, maxWidth) {
  var refT = (tRef !== undefined) ? tRef : 2.0;
  var lines = ['var tRef = ' + refT + ';', 'var maxW = ' + (minWidth || 300) + ';'];
  for (var i = 0; i < textSpecs.length; i++) {
    var name = textSpecs[i][0];
    var extra = textSpecs[i][1] || 0;
    lines.push('maxW = Math.max(maxW, thisComp.layer("' + name + '").sourceRectAtTime(tRef, false).width + ' + extra + ');');
  }
  lines.push('var padR = thisComp.layer("' + ctrlName + '").effect("Right Padding")("Slider");');
  if (maxWidth !== undefined && maxWidth > 0) {
    lines.push('var fullW = Math.min(' + maxWidth + ', maxW + ' + (leftPad || 32) + ' + padR);');
  } else {
    lines.push('var fullW = maxW + ' + (leftPad || 32) + ' + padR;');
  }
  lines.push('var r = clamp(thisComp.layer("' + ctrlName + '").effect("Card Reveal")("Slider") / 100, 0, 1);');
  return lines.join('\n') + '\n';
}

/**
 * Copy-length QA stress test: temporarily tests short & long strings on a text layer,
 * measures resulting text width and card width at tRef, then restores original text in finally.
 */
function pkgStressTestWidth(compId, textLayerId, cardLayerId, cardSizePropPath, maxSafeCardWidth, tRef, testStrings) {
  var refT = (tRef !== undefined) ? tRef : 2.0;
  var safeMax = maxSafeCardWidth || 1280;
  var samples = testStrings || ["极简", "全场景智能光伏系统架构与视觉艺术指导"];
  var txtLyr = layerById(compId, textLayerId);
  var txtProp = txtLyr.property("ADBE Text Properties").property("ADBE Text Document");
  var origDoc = txtProp.value;
  var origText = origDoc.text;
  var origTextW = txtLyr.sourceRectAtTime(refT, false).width;

  var cardProp = (cardLayerId && cardSizePropPath)
    ? walkProperty(layerById(compId, cardLayerId), cardSizePropPath)
    : null;
  var origCardW = cardProp ? cardProp.valueAtTime(refT, false)[0] : null;
  var results = [];

  try {
    for (var i = 0; i < samples.length; i++) {
      var doc = txtProp.value;
      doc.text = samples[i];
      txtProp.setValue(doc);
      var tw = txtLyr.sourceRectAtTime(refT, false).width;
      var cw = cardProp ? cardProp.valueAtTime(refT, false)[0] : null;
      results.push({
        text: samples[i],
        textWidth: Math.round(tw * 10) / 10,
        cardWidth: (cw !== null) ? (Math.round(cw * 10) / 10) : null,
        overflowsSafe: (cw !== null) ? (cw > safeMax) : (tw > safeMax)
      });
    }
  } finally {
    var restoreDoc = txtProp.value;
    restoreDoc.text = origText;
    txtProp.setValue(restoreDoc);
  }

  return {
    originalText: origText,
    originalTextWidth: Math.round(origTextW * 10) / 10,
    originalCardWidth: (origCardW !== null) ? (Math.round(origCardW * 10) / 10) : null,
    maxSafeCardWidth: safeMax,
    results: results
  };
}

// --- Category Engineering Builders (v1.4: Credits, Tables, Charts, Timelines)

/**
 * [C06] Flicker-Free End Credits / Legal Crawl Position expression.
 * Moves strictly by integer pixels per frame (`2`, `3`, or `4`) to eliminate shutter judder.
 */
function pkgIntegerScrollExpr(speedPxPerFrame, tStart) {
  var sp = Math.max(1, Math.round(speedPxPerFrame || 3));
  var ts = (tStart !== undefined) ? tStart : 0;
  return [
    'var speed = ' + sp + ';',
    'var dt = Math.max(0, time - (' + ts + '));',
    'var f = Math.floor(dt / thisComp.frameDuration);',
    '[value[0], value[1] - f * speed];'
  ].join('\n');
}

/**
 * [C08] Build a baseline-anchored Animated Bar Chart with staggered growth,
 * dynamic top-riding value counters, and single-accent hero bar highlighting.
 *
 * opts: {
 *   ctrlId, ctrlName, accentEffectName ("Accent Color"),
 *   originX, baseY, chartWidth, maxHeight, barWidth,
 *   maxValue, unit ("%" or ""), decimals (1),
 *   items: [{ label: "2023", value: 21.4, highlight: false }, ...],
 *   neutralBarHex ("#3B4252"), accentHex ("#3B9EFF"),
 *   textHex ("#F2F5F8"), mutedHex ("#8C96A8"),
 *   labelFont ("HarmonyOS_Sans_SC"), valueFont ("SourceCodeProRoman-SemiBold"),
 *   tStart (0.20), stagger (0.09)
 * }
 */
function pkgBuildBarChart(compId, opts) {
  var n = opts.items.length;
  var ox = opts.originX || 320;
  var by = opts.baseY || 780;
  var cw = opts.chartWidth || 960;
  var maxH = opts.maxHeight || 360;
  var bw = opts.barWidth || 68;
  var maxV = opts.maxValue || 100;
  var unit = opts.unit || "";
  var dec = (opts.decimals !== undefined) ? opts.decimals : 1;
  var t0 = (opts.tStart !== undefined) ? opts.tStart : 0.20;
  var stag = (opts.stagger !== undefined) ? opts.stagger : 0.09;
  var ctrlName = opts.ctrlName || "CTRL_Chart";
  var accentFx = opts.accentEffectName || "Accent Color";
  var neutralHex = opts.neutralBarHex || "#3B4252";
  var accentHex = opts.accentHex || "#3B9EFF";
  var textHex = opts.textHex || "#F2F5F8";
  var mutedHex = opts.mutedHex || "#8C96A8";
  var lblFont = opts.labelFont || "HarmonyOS_Sans_SC";
  var valFont = opts.valueFont || "SourceCodeProRoman-SemiBold";

  // Baseline rule
  var axis = OPS.create_shape_layer({ compId: compId, name: "Chart_Baseline" });
  OPS.add_shape_content({ compId: compId, layerId: axis.id, content: { type: "group", name: "Axis" } });
  OPS.add_shape_content({
    compId: compId, layerId: axis.id, parentGroupPath: ["Contents", "Axis", "Contents"],
    content: { type: "path", name: "Path", closed: false, vertices: [[ox, by], [ox + cw, by]] }
  });
  OPS.add_shape_content({
    compId: compId, layerId: axis.id, parentGroupPath: ["Contents", "Axis", "Contents"],
    content: { type: "stroke", name: "Stroke", color: pkgHex(mutedHex), width: 1.4, opacity: 35 }
  });
  OPS.add_shape_content({
    compId: compId, layerId: axis.id, parentGroupPath: ["Contents", "Axis", "Contents"],
    content: { type: "trim", name: "Trim", start: 0, end: 0 }
  });
  OPS.set_expression({
    compId: compId, layerId: axis.id, propertyPath: ["Contents", "Axis", "Contents", "Trim", "End"],
    expression: pkgResponsiveScalarExpr(Math.max(0, t0 - 0.14), t0 + 0.34, 0.72, 0.34, 0, 100, 0, 4, 3)
  });
  if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: axis.id, parentLayerId: opts.ctrlId, preserveTransform: true });

  var pitch = cw / n;
  var barIds = [];
  for (var i = 0; i < n; i++) {
    var it = opts.items[i];
    var bx = ox + pitch * (i + 0.5);
    var targetH = Math.max(6, (it.value / maxV) * maxH);
    var ti = t0 + i * stag;
    var outL = 0.88 - i * 0.04;

    var bar = OPS.create_shape_layer({ compId: compId, name: "Bar_" + (i + 1) + "_" + it.label });
    OPS.add_shape_content({ compId: compId, layerId: bar.id, content: { type: "group", name: "Col" } });
    OPS.add_shape_content({
      compId: compId, layerId: bar.id, parentGroupPath: ["Contents", "Col", "Contents"],
      content: { type: "rect", name: "Rect", size: [bw, targetH], position: [bx, by - targetH / 2], roundness: 3 }
    });
    OPS.add_shape_content({
      compId: compId, layerId: bar.id, parentGroupPath: ["Contents", "Col", "Contents"],
      content: { type: "fill", name: "Fill", color: pkgHex(it.highlight ? accentHex : neutralHex), opacity: it.highlight ? 100 : 85 }
    });
    if (it.highlight && opts.ctrlId) {
      pkgLinkColor(compId, bar.id, ["Contents", "Col", "Contents", "Fill", "Color"], ctrlName, accentFx, 0);
    }
    OPS.set_expression({
      compId: compId, layerId: bar.id, propertyPath: ["Contents", "Col", "Contents", "Rect", "Size"],
      expression: pkgResponsiveVec2Expr(ti, ti + 0.56, outL, 0.30, [bw, 0.5], [bw, targetH], [bw, 0.5], 4, 3)
    });
    OPS.set_expression({
      compId: compId, layerId: bar.id, propertyPath: ["Contents", "Col", "Contents", "Rect", "Position"],
      expression: 'var h = content("Col").content("Rect").size[1]; [' + bx + ', ' + by + ' - h / 2];'
    });
    OPS.set_expression({
      compId: compId, layerId: bar.id, propertyPath: ["Transform", "Opacity"],
      expression: 'content("Col").content("Rect").size[1] > 1.5 ? 100 : 0;'
    });
    if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: bar.id, parentLayerId: opts.ctrlId, preserveTransform: true });

    // Top-riding dynamic value label
    var vTxt = OPS.create_text_layer({
      compId: compId, name: "TXT_BarVal_" + (i + 1), text: it.value.toFixed(dec) + unit,
      font: valFont, size: it.highlight ? 22 : 18,
      color: pkgHex(it.highlight ? accentHex : textHex), tracking: 10,
      anchorAlign: "center", position: [bx, by - targetH - 14]
    });
    if (it.highlight && opts.ctrlId) {
      var vf = OPS.add_effect({ compId: compId, layerId: vTxt.id, matchName: "ADBE Fill" });
      pkgLinkColor(compId, vTxt.id, ["Effects", vf.index, "ADBE Fill-0002"], ctrlName, accentFx, 0.08);
    }
    OPS.set_expression({
      compId: compId, layerId: vTxt.id, propertyPath: ["Text", "Source Text"],
      expression: 'var u = clamp((time - ' + ti + ') / 0.56, 0, 1); (' + it.value + ' * (1 - Math.pow(1 - u, 4))).toFixed(' + dec + ') + "' + unit + '";'
    });
    OPS.set_expression({
      compId: compId, layerId: vTxt.id, propertyPath: ["Transform", "Position"],
      expression: 'var h = thisComp.layer("Bar_' + (i + 1) + '_' + it.label + '").content("Col").content("Rect").size[1]; [' + bx + ', ' + by + ' - h - 14];'
    });
    OPS.set_expression({
      compId: compId, layerId: vTxt.id, propertyPath: ["Transform", "Opacity"],
      expression: pkgResponsiveScalarExpr(ti + 0.08, ti + 0.34, outL + 0.04, 0.22, 0, 100, 0, 3, 2)
    });
    if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: vTxt.id, parentLayerId: opts.ctrlId, preserveTransform: true });

    // X-axis label
    var lTxt = OPS.create_text_layer({
      compId: compId, name: "TXT_BarLbl_" + (i + 1), text: it.label,
      font: lblFont, size: 15, color: pkgHex(it.highlight ? textHex : mutedHex), tracking: 40,
      anchorAlign: "center", position: [bx, by + 30]
    });
    OPS.set_expression({
      compId: compId, layerId: lTxt.id, propertyPath: ["Transform", "Opacity"],
      expression: pkgResponsiveScalarExpr(ti, ti + 0.32, outL + 0.06, 0.22, 0, 100, 0, 3, 2)
    });
    if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: lTxt.id, parentLayerId: opts.ctrlId, preserveTransform: true });

    barIds.push(bar.id);
  }
  return { axisId: axis.id, barIds: barIds };
}

/**
 * [C07] Build a pixel-aligned Animated Comparison Table with staggered row reveals,
 * Trim-Paths hairline dividers, right-aligned monospace numeric columns, and
 * single-accent winner column highlighting.
 *
 * opts: {
 *   ctrlId, ctrlName, accentEffectName ("Accent Color"),
 *   leftX, topY, rowHeight (56), headerHeight (48),
 *   colWidths: [280, 200, 220],         // column widths in px
 *   colAligns: ["left", "right", "right"],
 *   highlightCol: 2,                    // 0-based index of winner column (-1 for none)
 *   headers: ["核心参数", "上一代架构", "全新一代 Pro"],
 *   rows: [["光电效率", "23.2%", "25.8%"], ...],
 *   plateHex ("#141820"), highlightTintHex ("#3B9EFF"),
 *   textHex ("#F2F5F8"), mutedHex ("#8C96A8"), dividerHex ("#F2F5F8"),
 *   headerFont ("HarmonyOS_Sans_SC_Medium"), labelFont ("HarmonyOS_Sans_SC"),
 *   numFont ("SourceCodeProRoman-SemiBold"),
 *   tStart (0.15), rowStagger (0.08)
 * }
 */
function pkgBuildComparisonTable(compId, opts) {
  var lx = opts.leftX || 420;
  var ty = opts.topY || 260;
  var rowH = opts.rowHeight || 58;
  var hdrH = opts.headerHeight || 52;
  var colW = opts.colWidths;
  var colA = opts.colAligns;
  var hiCol = (opts.highlightCol !== undefined) ? opts.highlightCol : -1;
  var rows = opts.rows;
  var numCols = colW.length;
  var numRows = rows.length;
  var t0 = (opts.tStart !== undefined) ? opts.tStart : 0.15;
  var rStag = (opts.rowStagger !== undefined) ? opts.rowStagger : 0.08;
  var ctrlName = opts.ctrlName || "CTRL_Table";
  var accentFx = opts.accentEffectName || "Accent Color";
  var accentHex = opts.highlightTintHex || "#3B9EFF";
  var textHex = opts.textHex || "#F2F5F8";
  var mutedHex = opts.mutedHex || "#8C96A8";
  var divHex = opts.dividerHex || "#F2F5F8";
  var hdrFont = opts.headerFont || "HarmonyOS_Sans_SC_Medium";
  var lblFont = opts.labelFont || "HarmonyOS_Sans_SC";
  var numFont = opts.numFont || "SourceCodeProRoman-SemiBold";

  // Precompute column left edges & total width
  var colLeft = [];
  var totalW = 0;
  for (var c = 0; c < numCols; c++) {
    colLeft.push(lx + totalW);
    totalW += colW[c];
  }
  var totalH = hdrH + numRows * rowH;

  // 1. Winner Column Soft Highlight Band + Top Accent Datum Bar
  var hiBandId = null;
  if (hiCol >= 0 && hiCol < numCols) {
    var hx = colLeft[hiCol];
    var hw = colW[hiCol];
    var hiLyr = OPS.create_shape_layer({ compId: compId, name: "Table_WinnerColumn" });
    OPS.add_shape_content({ compId: compId, layerId: hiLyr.id, content: { type: "group", name: "TopBar" } });
    OPS.add_shape_content({
      compId: compId, layerId: hiLyr.id, parentGroupPath: ["Contents", "TopBar", "Contents"],
      content: { type: "rect", name: "Rect", size: [hw, 3], position: [hx + hw / 2, ty + 1.5] }
    });
    OPS.add_shape_content({
      compId: compId, layerId: hiLyr.id, parentGroupPath: ["Contents", "TopBar", "Contents"],
      content: { type: "fill", name: "Fill", color: pkgHex(accentHex), opacity: 100 }
    });
    if (opts.ctrlId) {
      pkgLinkColor(compId, hiLyr.id, ["Contents", "TopBar", "Contents", "Fill", "Color"], ctrlName, accentFx, 0);
    }

    OPS.add_shape_content({ compId: compId, layerId: hiLyr.id, content: { type: "group", name: "Tint" } });
    OPS.add_shape_content({
      compId: compId, layerId: hiLyr.id, parentGroupPath: ["Contents", "Tint", "Contents"],
      content: { type: "rect", name: "Rect", size: [hw, totalH], position: [hx + hw / 2, ty + totalH / 2], roundness: 4 }
    });
    OPS.add_shape_content({
      compId: compId, layerId: hiLyr.id, parentGroupPath: ["Contents", "Tint", "Contents"],
      content: { type: "fill", name: "Fill", color: pkgHex(accentHex), opacity: 12 }
    });
    if (opts.ctrlId) {
      pkgLinkColor(compId, hiLyr.id, ["Contents", "Tint", "Contents", "Fill", "Color"], ctrlName, accentFx, 0);
    }

    OPS.set_expression({
      compId: compId, layerId: hiLyr.id, propertyPath: ["Contents", "Tint", "Contents", "Rect", "Size"],
      expression: pkgResponsiveVec2Expr(t0 + 0.16, t0 + 0.68, 0.86, 0.34, [hw, 1], [hw, totalH], [hw, 1], 4, 3)
    });
    OPS.set_expression({
      compId: compId, layerId: hiLyr.id, propertyPath: ["Contents", "Tint", "Contents", "Rect", "Position"],
      expression: 'var h = content("Tint").content("Rect").size[1]; [' + (hx + hw / 2) + ', ' + ty + ' + h / 2];'
    });
    OPS.set_expression({
      compId: compId, layerId: hiLyr.id, propertyPath: ["Contents", "TopBar", "Contents", "Rect", "Size"],
      expression: pkgResponsiveVec2Expr(t0 + 0.12, t0 + 0.46, 0.78, 0.28, [0.5, 3], [hw, 3], [0.5, 3], 4, 3)
    });
    OPS.set_expression({
      compId: compId, layerId: hiLyr.id, propertyPath: ["Transform", "Opacity"],
      expression: pkgResponsiveScalarExpr(t0 + 0.12, t0 + 0.28, 0.72, 0.20, 0, 100, 0, 2, 2)
    });
    if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: hiLyr.id, parentLayerId: opts.ctrlId, preserveTransform: true });
    hiBandId = hiLyr.id;
  }

  // 2. Hairline Horizontal Row Dividers (Trim Paths staggered top-to-bottom)
  var gridLyr = OPS.create_shape_layer({ compId: compId, name: "Table_GridRules" });
  for (var r = 0; r <= numRows; r++) {
    var gy = ty + hdrH + r * rowH;
    var gName = "Rule_" + r;
    OPS.add_shape_content({ compId: compId, layerId: gridLyr.id, content: { type: "group", name: gName } });
    OPS.add_shape_content({
      compId: compId, layerId: gridLyr.id, parentGroupPath: ["Contents", gName, "Contents"],
      content: { type: "path", name: "Path", closed: false, vertices: [[lx, gy], [lx + totalW, gy]] }
    });
    OPS.add_shape_content({
      compId: compId, layerId: gridLyr.id, parentGroupPath: ["Contents", gName, "Contents"],
      content: { type: "stroke", name: "Stroke", color: pkgHex(divHex), width: (r === 0) ? 1.4 : 1.0, opacity: (r === 0) ? 28 : 13 }
    });
    OPS.add_shape_content({
      compId: compId, layerId: gridLyr.id, parentGroupPath: ["Contents", gName, "Contents"],
      content: { type: "trim", name: "Trim", start: 0, end: 0 }
    });
    OPS.set_expression({
      compId: compId, layerId: gridLyr.id, propertyPath: ["Contents", gName, "Contents", "Trim", "End"],
      expression: pkgResponsiveScalarExpr(t0 + r * 0.055, t0 + r * 0.055 + 0.44, 0.88 - r * 0.03, 0.28, 0, 100, 0, 4, 3)
    });
  }
  if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: gridLyr.id, parentLayerId: opts.ctrlId, preserveTransform: true });

  // 3. Header Cells
  for (var hc = 0; hc < numCols; hc++) {
    var hAlign = colA[hc] || "left";
    var hX = (hAlign === "right") ? (colLeft[hc] + colW[hc] - 20) : (colLeft[hc] + 20);
    var hY = ty + hdrH * 0.62;
    var isHiH = (hc === hiCol);
    var hTxt = OPS.create_text_layer({
      compId: compId, name: "HDR_" + hc, text: opts.headers[hc],
      font: hdrFont, size: 15, color: pkgHex(isHiH ? accentHex : mutedHex),
      tracking: 60, anchorAlign: hAlign, position: [hX, hY]
    });
    if (isHiH && opts.ctrlId) {
      var hf = OPS.add_effect({ compId: compId, layerId: hTxt.id, matchName: "ADBE Fill" });
      pkgLinkColor(compId, hTxt.id, ["Effects", hf.index, "ADBE Fill-0002"], ctrlName, accentFx, 0.10);
    }
    OPS.set_expression({
      compId: compId, layerId: hTxt.id, propertyPath: ["Transform", "Position"],
      expression: pkgResponsiveVec2Expr(t0 + hc * 0.05, t0 + hc * 0.05 + 0.36, 0.96, 0.26, [hX, hY + 12], [hX, hY], [hX, hY - 10], 4, 3)
    });
    OPS.set_expression({
      compId: compId, layerId: hTxt.id, propertyPath: ["Transform", "Opacity"],
      expression: pkgResponsiveScalarExpr(t0 + hc * 0.05, t0 + hc * 0.05 + 0.26, 0.96, 0.20, 0, 100, 0, 3, 2)
    });
    if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: hTxt.id, parentLayerId: opts.ctrlId, preserveTransform: true });
  }

  // 4. Data Rows (staggered row-by-row with right-aligned monospace numbers)
  for (var ri = 0; ri < numRows; ri++) {
    var rTime = t0 + 0.14 + ri * rStag;
    var rOut = 0.92 - ri * 0.03;
    var rY = ty + hdrH + ri * rowH + rowH * 0.62;
    for (var ci = 0; ci < numCols; ci++) {
      var cAlign = colA[ci] || "left";
      var cX = (cAlign === "right") ? (colLeft[ci] + colW[ci] - 20) : (colLeft[ci] + 20);
      var isHiCell = (ci === hiCol);
      var isNum = (cAlign === "right");
      var cellTxt = OPS.create_text_layer({
        compId: compId, name: "CELL_R" + (ri + 1) + "_C" + ci, text: rows[ri][ci],
        font: isNum ? numFont : lblFont,
        size: isHiCell ? 20 : (isNum ? 18 : 16),
        color: pkgHex(isHiCell ? textHex : (ci === 0 ? textHex : mutedHex)),
        tracking: isNum ? 10 : 40,
        anchorAlign: cAlign, position: [cX, rY]
      });
      OPS.set_expression({
        compId: compId, layerId: cellTxt.id, propertyPath: ["Transform", "Position"],
        expression: pkgResponsiveVec2Expr(rTime + ci * 0.03, rTime + ci * 0.03 + 0.38, rOut, 0.26, [cX, rY + 14], [cX, rY], [cX, rY - 10], 4, 3)
      });
      OPS.set_expression({
        compId: compId, layerId: cellTxt.id, propertyPath: ["Transform", "Opacity"],
        expression: pkgResponsiveScalarExpr(rTime + ci * 0.03, rTime + ci * 0.03 + 0.26, rOut, 0.20, 0, isHiCell ? 100 : (ci === 0 ? 92 : 76), 0, 3, 2)
      });
      if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: cellTxt.id, parentLayerId: opts.ctrlId, preserveTransform: true });
    }
  }

  return { totalWidth: totalW, totalHeight: totalH, winnerBandId: hiBandId, gridId: gridLyr.id };
}

/**
 * [C09] Build a horizontal Process Timeline with connecting Trim-Paths spine,
 * staggered milestone nodes, and active-step emphasis.
 */
function pkgBuildTimelineNodes(compId, opts) {
  var lx = opts.leftX || 260;
  var ly = opts.centerY || 560;
  var totalW = opts.width || 1400;
  var steps = opts.steps; // [{ tag: "01", title: "需求解码", active: false }, ...]
  var n = steps.length;
  var t0 = (opts.tStart !== undefined) ? opts.tStart : 0.12;
  var accentHex = opts.accentHex || "#3B9EFF";
  var textHex = opts.textHex || "#F2F5F8";
  var mutedHex = opts.mutedHex || "#8C96A8";
  var ctrlName = opts.ctrlName || "CTRL_Timeline";
  var accentFx = opts.accentEffectName || "Accent Color";

  // Connecting spine
  var spine = OPS.create_shape_layer({ compId: compId, name: "Timeline_Spine" });
  OPS.add_shape_content({ compId: compId, layerId: spine.id, content: { type: "group", name: "Line" } });
  OPS.add_shape_content({
    compId: compId, layerId: spine.id, parentGroupPath: ["Contents", "Line", "Contents"],
    content: { type: "path", name: "Path", closed: false, vertices: [[lx, ly], [lx + totalW, ly]] }
  });
  OPS.add_shape_content({
    compId: compId, layerId: spine.id, parentGroupPath: ["Contents", "Line", "Contents"],
    content: { type: "stroke", name: "Stroke", color: pkgHex(mutedHex), width: 1.5, opacity: 32 }
  });
  OPS.add_shape_content({
    compId: compId, layerId: spine.id, parentGroupPath: ["Contents", "Line", "Contents"],
    content: { type: "trim", name: "Trim", start: 0, end: 0 }
  });
  OPS.set_expression({
    compId: compId, layerId: spine.id, propertyPath: ["Contents", "Line", "Contents", "Trim", "End"],
    expression: pkgResponsiveScalarExpr(t0, t0 + 0.72, 0.78, 0.36, 0, 100, 0, 4, 3)
  });
  if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: spine.id, parentLayerId: opts.ctrlId, preserveTransform: true });

  var nodeIds = [];
  for (var i = 0; i < n; i++) {
    var st = steps[i];
    var nx = (n === 1) ? lx : (lx + (totalW * i) / (n - 1));
    var ti = t0 + (i / Math.max(1, n - 1)) * 0.56;
    var node = OPS.create_shape_layer({ compId: compId, name: "Node_" + (i + 1), position: [nx, ly] });
    OPS.add_shape_content({ compId: compId, layerId: node.id, content: { type: "group", name: "Dot" } });
    OPS.add_shape_content({
      compId: compId, layerId: node.id, parentGroupPath: ["Contents", "Dot", "Contents"],
      content: { type: "ellipse", name: "C", size: st.active ? [18, 18] : [11, 11], position: [0, 0] }
    });
    OPS.add_shape_content({
      compId: compId, layerId: node.id, parentGroupPath: ["Contents", "Dot", "Contents"],
      content: { type: "fill", name: "F", color: pkgHex(st.active ? accentHex : mutedHex) }
    });
    if (st.active && opts.ctrlId) {
      pkgLinkColor(compId, node.id, ["Contents", "Dot", "Contents", "F", "Color"], ctrlName, accentFx, 0);
    }
    OPS.set_expression({ compId: compId, layerId: node.id, propertyPath: ["Transform", "Scale"], expression: pkgDampedSpringScaleExpr(ti, 0.74 - i * 0.04, 0.24, 16, 24, 12) });
    if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: node.id, parentLayerId: opts.ctrlId, preserveTransform: true });

    var tTag = OPS.create_text_layer({
      compId: compId, name: "TXT_StepTag_" + (i + 1), text: st.tag,
      font: opts.tagFont || "SourceCodeProRoman-SemiBold", size: 13,
      color: pkgHex(st.active ? accentHex : mutedHex), tracking: 120,
      anchorAlign: "center", position: [nx, ly - 26]
    });
    OPS.set_expression({ compId: compId, layerId: tTag.id, propertyPath: ["Transform", "Opacity"], expression: pkgResponsiveScalarExpr(ti + 0.04, ti + 0.30, 0.80, 0.22, 0, st.active ? 100 : 60, 0, 3, 2) });
    if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: tTag.id, parentLayerId: opts.ctrlId, preserveTransform: true });

    var tLbl = OPS.create_text_layer({
      compId: compId, name: "TXT_StepTitle_" + (i + 1), text: st.title,
      font: opts.labelFont || "HarmonyOS_Sans_SC_Medium", size: st.active ? 20 : 16,
      color: pkgHex(st.active ? textHex : mutedHex), tracking: 40,
      anchorAlign: "center", position: [nx, ly + 36]
    });
    OPS.set_expression({ compId: compId, layerId: tLbl.id, propertyPath: ["Transform", "Opacity"], expression: pkgResponsiveScalarExpr(ti + 0.06, ti + 0.34, 0.82, 0.22, 0, st.active ? 100 : 58, 0, 3, 2) });
    if (opts.ctrlId) OPS.parent_layer({ compId: compId, layerId: tLbl.id, parentLayerId: opts.ctrlId, preserveTransform: true });

    nodeIds.push(node.id);
  }
  return { spineId: spine.id, nodeIds: nodeIds };
}


// --- Native AE Layer Effects & Surface Shaders (v1.5) -----------------------

/**
 * [E01] Add Dual-Pass Studio Optical Elevation Shadow (tight AO + wide soft lift).
 * Preferred scriptable replacement for Layer Styles Drop Shadow.
 * opts: { shadowHex ("#090C12"), direction (180), aoOpacity (115), aoDist (4), aoSoft (10), liftOpacity (56), liftDist (20), liftSoft (46) }
 */
function pkgAddSoftElevation(compId, layerId, opts) {
  var o = opts || {};
  var col = pkgHex4(o.shadowHex || "#090C12");
  var dir = (o.direction !== undefined) ? o.direction : 180;

  var fx1 = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Drop Shadow" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Drop Shadow-0001", value: col });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Drop Shadow-0002", value: (o.aoOpacity !== undefined) ? o.aoOpacity : 115 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Drop Shadow-0003", value: dir });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Drop Shadow-0004", value: (o.aoDist !== undefined) ? o.aoDist : 4 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Drop Shadow-0005", value: (o.aoSoft !== undefined) ? o.aoSoft : 10 });

  var fx2 = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Drop Shadow" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Drop Shadow-0001", value: col });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Drop Shadow-0002", value: (o.liftOpacity !== undefined) ? o.liftOpacity : 56 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Drop Shadow-0003", value: dir });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Drop Shadow-0004", value: (o.liftDist !== undefined) ? o.liftDist : 20 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Drop Shadow-0005", value: (o.liftSoft !== undefined) ? o.liftSoft : 46 });

  return { aoIndex: fx1.index, liftIndex: fx2.index };
}

/**
 * [E02] Add Animated Metallic / Glass Specular Glint (CC Light Sweep).
 * opts: { startPt ([320,540]), endPt ([1600,540]), tStart (0.65), tEnd (1.85), direction (-32), shape (2), width (72), sweepIntensity (32), edgeIntensity (52), edgeThickness (1.2), colorHex ("#FFFFFF") }
 */
function pkgAddLightSweep(compId, layerId, opts) {
  var o = opts || {};
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "CC Light Sweep" });
  var p0 = o.startPt || [300, 540];
  var p1 = o.endPt || [1620, 540];
  var t0 = (o.tStart !== undefined) ? o.tStart : 0.65;
  var t1 = (o.tEnd !== undefined) ? o.tEnd : 1.85;

  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Light Sweep-0001", value: p0 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Light Sweep-0002", value: (o.direction !== undefined) ? o.direction : -32 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Light Sweep-0003", value: (o.shape !== undefined) ? o.shape : 2 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Light Sweep-0004", value: (o.width !== undefined) ? o.width : 72 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Light Sweep-0005", value: (o.sweepIntensity !== undefined) ? o.sweepIntensity : 32 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Light Sweep-0006", value: (o.edgeIntensity !== undefined) ? o.edgeIntensity : 52 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Light Sweep-0007", value: (o.edgeThickness !== undefined) ? o.edgeThickness : 1.2 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "CC Light Sweep-0008", value: pkgHex4(o.colorHex || "#FFFFFF") });

  // Clean cubic ease-in-out sweep across the layer
  OPS.set_expression({
    compId: compId, layerId: layerId,
    propertyPath: ["Effects", fx.index, "CC Light Sweep-0001"],
    expression: [
      'var u = clamp((time - (' + t0 + ')) / Math.max(0.01, (' + t1 + ') - (' + t0 + ')), 0, 1);',
      'var e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;',
      '[' + p0[0] + ' + (' + (p1[0] - p0[0]) + ') * e, ' + p0[1] + ' + (' + (p1[1] - p0[1]) + ') * e];'
    ].join('\n')
  });
  return fx.index;
}

/**
 * [E03] Add Tactile Rim Bevel (ADBE Bevel Alpha) — crisp brushed metal / ceramic edge.
 */
function pkgAddBevelRim(compId, layerId, thickness, angleDeg, intensity, lightHex) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Bevel Alpha" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Bevel Alpha-0001", value: (thickness !== undefined) ? thickness : 2.2 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Bevel Alpha-0002", value: (angleDeg !== undefined) ? angleDeg : -45 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Bevel Alpha-0003", value: pkgHex4(lightHex || "#FFFFFF") });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Bevel Alpha-0004", value: (intensity !== undefined) ? intensity : 0.55 });
  return fx.index;
}

/**
 * [E05] Add Calibrated Dual-Pass Cinema Optical Halation (ADBE Glo2 x 2).
 * Tight core + wide subtle bloom — avoids cheap neon slop.
 */
function pkgAddOpticalGlow(compId, layerId, opts) {
  var o = opts || {};
  var fx1 = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Glo2" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Glo2-0002", value: (o.coreThreshold !== undefined) ? o.coreThreshold : 70 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Glo2-0003", value: (o.coreRadius !== undefined) ? o.coreRadius : 14 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Glo2-0004", value: (o.coreIntensity !== undefined) ? o.coreIntensity : 0.45 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx1.index, paramMatchName: "ADBE Glo2-0005", value: 2 }); // Composite On Top

  var fx2 = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Glo2" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Glo2-0002", value: (o.haloThreshold !== undefined) ? o.haloThreshold : 80 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Glo2-0003", value: (o.haloRadius !== undefined) ? o.haloRadius : 76 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Glo2-0004", value: (o.haloIntensity !== undefined) ? o.haloIntensity : 0.22 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx2.index, paramMatchName: "ADBE Glo2-0005", value: 2 });

  return { coreIndex: fx1.index, haloIndex: fx2.index };
}

/**
 * [E09] Add Matte-Free Architectural Venetian Blinds Louver Reveal (ADBE Venetian Blinds).
 * opts: { direction (0), width (20), feather (2), tIn0 (0.08), tIn1 (0.58), outLead (0.80), outDur (0.34) }
 */
function pkgAddVenetianReveal(compId, layerId, opts) {
  var o = opts || {};
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Venetian Blinds" });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Venetian Blinds-0002", value: (o.direction !== undefined) ? o.direction : 0 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Venetian Blinds-0003", value: (o.width !== undefined) ? o.width : 20 });
  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Venetian Blinds-0004", value: (o.feather !== undefined) ? o.feather : 2 });
  OPS.set_expression({
    compId: compId, layerId: layerId,
    propertyPath: ["Effects", fx.index, "ADBE Venetian Blinds-0001"],
    expression: pkgResponsiveScalarExpr(
      (o.tIn0 !== undefined) ? o.tIn0 : 0.08,
      (o.tIn1 !== undefined) ? o.tIn1 : 0.58,
      (o.outLead !== undefined) ? o.outLead : 0.80,
      (o.outDur !== undefined) ? o.outDur : 0.34,
      100, 0, 100, 4, 3
    )
  });
  return fx.index;
}

/**
 * [E13] Add Anisotropic Directional Whip-Pan Blur burst (ADBE Motion Blur = Directional Blur).
 * Peaks smoothly at max velocity during IN and OUT transitions; zero during Hold.
 */
function pkgAddDirectionalWhip(compId, layerId, angleDeg, maxBlur, tIn0, tIn1, outLead, outDur) {
  var fx = OPS.add_effect({ compId: compId, layerId: layerId, matchName: "ADBE Motion Blur" });
  var mb = (maxBlur !== undefined) ? maxBlur : 32;
  var a = (angleDeg !== undefined) ? angleDeg : 90;
  var i0 = (tIn0 !== undefined) ? tIn0 : 0.08;
  var i1 = (tIn1 !== undefined) ? tIn1 : 0.48;
  var ol = (outLead !== undefined) ? outLead : 0.72;
  var od = (outDur !== undefined) ? outDur : 0.30;

  OPS.set_effect_param({ compId: compId, layerId: layerId, effectIndex: fx.index, paramMatchName: "ADBE Motion Blur-0001", value: a });
  OPS.set_expression({
    compId: compId, layerId: layerId,
    propertyPath: ["Effects", fx.index, "ADBE Motion Blur-0002"],
    expression: [
      'var tOut0 = thisComp.duration - (' + ol + ');',
      'var tOut1 = tOut0 + (' + od + ');',
      'var maxB = ' + mb + ';',
      'if (time >= ' + i0 + ' && time <= ' + i1 + ') {',
      '  var u = (time - ' + i0 + ') / Math.max(0.01, ' + (i1 - i0) + ');',
      '  Math.sin(u * Math.PI) * Math.pow(1 - u, 0.7) * maxB;',
      '} else if (time >= tOut0 && time <= tOut1) {',
      '  var v = (time - tOut0) / Math.max(0.01, ' + od + ');',
      '  Math.sin(v * Math.PI) * Math.pow(v, 0.7) * maxB;',
      '} else { 0; }'
    ].join('\n')
  });
  return fx.index;
}

// --- Universal Composable Native Text Animator Engine (v1.5 · T19–T24) ------

/**
 * Universal Native Text Animator Builder.
 * Flexibly composes ANY subset of AE's 18 verified native Text Animator properties
 * + Range Selector (shape, basedOn, easeHigh/Low, randomize, responsive offset)
 * + optional secondary Wiggly Selector (e.g. Mode 3 = Intersect for transient entrance wobble).
 *
 * spec: {
 *   name ("PkgAnimator"),
 *   anchorGrouping (1=Char, 2=Word, 3=Line, 4=All — optional),
 *   props: {
 *     position: [x, y, z], scale: [sx, sy, sz], rotation: deg,
 *     rotationX: deg, rotationY: deg, skew: deg, skewAxis: deg,
 *     opacity: 0..100, fillColor: "#rrggbb"|[r,g,b], fillOpacity: 0..100,
 *     fillHue: deg, fillBrightness: -100..100,
 *     strokeColor: "#rrggbb"|[r,g,b], strokeWidth: px,
 *     tracking: px, lineSpacing: [x,y], blur: px|[bx,by], charOffset: int
 *   },
 *   range: {
 *     units (1=Pct, 2=Index), basedOn (1=Char, 2=CharExclSp, 3=Word, 4=Line),
 *     mode (1=Add..6=Diff), shape (2=RampUp, 4=Triangle, 6=Smooth),
 *     easeHigh (75), easeLow (0), randomize (false), seed (1),
 *     start (0), end (100), offset (0), offsetExpr ("..."),
 *     tIn0, tIn1, outLead, outDur (auto-builds responsive -100 -> +100 -> -100 offsetExpr if set)
 *   },
 *   wiggly: { mode (3=Intersect), freq (2.2), correlation (25), maxAmount (100), minAmount (-100) } // optional
 * }
 */
function pkgAddTextAnimator(compId, layerId, spec) {
  var dom = layerById(compId, layerId);
  var p = spec.props || {};
  var need3D = (p.rotationX !== undefined || p.rotationY !== undefined);
  if (need3D && !dom.threeDPerChar) {
    dom.threeDPerChar = true;
  }

  var textProps = dom.property("ADBE Text Properties");
  if (spec.anchorGrouping !== undefined) {
    var more = textProps.property("ADBE Text More Options");
    if (more) {
      more.property("ADBE Text Anchor Point Option").setValue(spec.anchorGrouping);
    }
  }

  var anim = textProps.property("ADBE Text Animators").addProperty("ADBE Text Animator");
  anim.name = spec.name || "PkgAnimator";
  var ap = anim.property("ADBE Text Animator Properties");

  function toVec3(v, zDef) {
    if (v.length === 2) return [v[0], v[1], zDef];
    return v;
  }
  function toRGB(c) {
    return (typeof c === "string") ? pkgHex(c) : c;
  }

  if (p.position !== undefined) ap.addProperty("ADBE Text Position 3D").setValue(toVec3(p.position, 0));
  if (p.scale !== undefined) ap.addProperty("ADBE Text Scale 3D").setValue(toVec3(p.scale, 100));
  if (p.rotation !== undefined) ap.addProperty("ADBE Text Rotation").setValue(p.rotation);
  if (p.rotationX !== undefined) ap.addProperty("ADBE Text Rotation X").setValue(p.rotationX);
  if (p.rotationY !== undefined) ap.addProperty("ADBE Text Rotation Y").setValue(p.rotationY);
  if (p.skew !== undefined) ap.addProperty("ADBE Text Skew").setValue(p.skew);
  if (p.skewAxis !== undefined) ap.addProperty("ADBE Text Skew Axis").setValue(p.skewAxis);
  if (p.opacity !== undefined) ap.addProperty("ADBE Text Opacity").setValue(p.opacity);
  if (p.fillColor !== undefined) ap.addProperty("ADBE Text Fill Color").setValue(toRGB(p.fillColor));
  if (p.fillOpacity !== undefined) ap.addProperty("ADBE Text Fill Opacity").setValue(p.fillOpacity);
  if (p.fillHue !== undefined) ap.addProperty("ADBE Text Fill Hue").setValue(p.fillHue);
  if (p.fillBrightness !== undefined) ap.addProperty("ADBE Text Fill Brightness").setValue(p.fillBrightness);
  if (p.strokeColor !== undefined) ap.addProperty("ADBE Text Stroke Color").setValue(toRGB(p.strokeColor));
  if (p.strokeWidth !== undefined) ap.addProperty("ADBE Text Stroke Width").setValue(p.strokeWidth);
  if (p.tracking !== undefined) ap.addProperty("ADBE Text Tracking Amount").setValue(p.tracking);
  if (p.lineSpacing !== undefined) ap.addProperty("ADBE Text Line Spacing").setValue(p.lineSpacing);
  if (p.blur !== undefined) ap.addProperty("ADBE Text Blur").setValue((typeof p.blur === "number") ? [p.blur, p.blur] : p.blur);
  if (p.charOffset !== undefined) ap.addProperty("ADBE Text Character Offset").setValue(p.charOffset);

  var sels = anim.property("ADBE Text Selectors");
  var r = spec.range;
  if (r) {
    var rs = sels.addProperty("ADBE Text Selector");
    var adv = rs.property("ADBE Text Range Advanced");
    if (r.units !== undefined) adv.property("ADBE Text Range Units").setValue(r.units);
    if (r.basedOn !== undefined) adv.property("ADBE Text Range Type2").setValue(r.basedOn);
    if (r.mode !== undefined) adv.property("ADBE Text Selector Mode").setValue(r.mode);
    if (r.shape !== undefined) adv.property("ADBE Text Range Shape").setValue(r.shape);
    if (r.easeHigh !== undefined) adv.property("ADBE Text Levels Max Ease").setValue(r.easeHigh);
    if (r.easeLow !== undefined) adv.property("ADBE Text Levels Min Ease").setValue(r.easeLow);
    if (r.randomize) adv.property("ADBE Text Randomize Order").setValue(1);
    if (r.seed !== undefined) adv.property("ADBE Text Random Seed").setValue(r.seed);

    var useIdx = (r.units === 2);
    var pStart = rs.property(useIdx ? "ADBE Text Index Start" : "ADBE Text Percent Start");
    var pEnd = rs.property(useIdx ? "ADBE Text Index End" : "ADBE Text Percent End");
    var pOff = rs.property(useIdx ? "ADBE Text Index Offset" : "ADBE Text Percent Offset");

    if (r.start !== undefined) pStart.setValue(r.start);
    if (r.end !== undefined) pEnd.setValue(r.end);
    if (r.offset !== undefined) pOff.setValue(r.offset);
    if (r.offsetExpr) {
      pOff.expression = r.offsetExpr;
    } else if (r.tIn0 !== undefined && r.tIn1 !== undefined) {
      pOff.expression = pkgResponsiveScalarExpr(
        r.tIn0, r.tIn1,
        (r.outLead !== undefined) ? r.outLead : 0.80,
        (r.outDur !== undefined) ? r.outDur : 0.36,
        -100, 100, -100, 3, 2
      );
    }
  }

  var w = spec.wiggly;
  if (w) {
    var ws = sels.addProperty("ADBE Text Wiggly Selector");
    if (w.mode !== undefined) ws.property("ADBE Text Selector Mode").setValue(w.mode);
    if (w.freq !== undefined) ws.property("ADBE Text Temporal Freq").setValue(w.freq);
    if (w.correlation !== undefined) ws.property("ADBE Text Character Correlation").setValue(w.correlation);
    if (w.maxAmount !== undefined) ws.property("ADBE Text Max Amount").setValue(w.maxAmount);
    if (w.minAmount !== undefined) ws.property("ADBE Text Min Amount").setValue(w.minAmount);
  }

  return anim.name;
}

/** [T19] Per-Character 3D Flip / Split-Flap Fold (auto-enables threeDPerChar). */
function pkgAddText3DFlip(compId, layerId, opts) {
  var o = opts || {};
  var axis = (o.axis || "x").toLowerCase();
  var ang = (o.angleDeg !== undefined) ? o.angleDeg : -88;
  var pr = {
    opacity: 0,
    position: [0, (o.risePx !== undefined) ? o.risePx : 14, 0],
    blur: (o.blur !== undefined) ? o.blur : 6
  };
  if (axis === "y") pr.rotationY = ang;
  else pr.rotationX = ang;

  return pkgAddTextAnimator(compId, layerId, {
    name: o.name || "Flip3D",
    anchorGrouping: (o.anchorGrouping !== undefined) ? o.anchorGrouping : 1,
    props: pr,
    range: {
      shape: 2,
      basedOn: (o.basedOn !== undefined) ? o.basedOn : 1,
      easeHigh: (o.easeHigh !== undefined) ? o.easeHigh : 80,
      easeLow: 0,
      tIn0: (o.tIn0 !== undefined) ? o.tIn0 : 0.10,
      tIn1: (o.tIn1 !== undefined) ? o.tIn1 : 0.82,
      outLead: (o.outLead !== undefined) ? o.outLead : 0.85,
      outDur: (o.outDur !== undefined) ? o.outDur : 0.42
    }
  });
}

/** [T20] Kinetic Skew-Slam Broadcast Whip (inertial shear + horizontal blur). */
function pkgAddTextSkewSlam(compId, layerId, opts) {
  var o = opts || {};
  return pkgAddTextAnimator(compId, layerId, {
    name: o.name || "SkewSlam",
    props: {
      position: [(o.offsetX !== undefined) ? o.offsetX : -56, 0, 0],
      skew: (o.skewDeg !== undefined) ? o.skewDeg : -26,
      opacity: 0,
      blur: [(o.blurX !== undefined) ? o.blurX : 14, 0]
    },
    range: {
      shape: 2,
      basedOn: (o.basedOn !== undefined) ? o.basedOn : 1,
      easeHigh: 85,
      easeLow: 0,
      tIn0: (o.tIn0 !== undefined) ? o.tIn0 : 0.08,
      tIn1: (o.tIn1 !== undefined) ? o.tIn1 : 0.56,
      outLead: (o.outLead !== undefined) ? o.outLead : 0.72,
      outDur: (o.outDur !== undefined) ? o.outDur : 0.34
    }
  });
}

/** [T21] Single-Layer Color / Luminance Wave Spotlight (native RSVP / emphasis sweep). */
function pkgAddTextColorWave(compId, layerId, opts) {
  var o = opts || {};
  var win = (o.windowPct !== undefined) ? o.windowPct : 28;
  var t0 = (o.tStart !== undefined) ? o.tStart : 0.90;
  var t1 = (o.tEnd !== undefined) ? o.tEnd : 3.20;
  var pr = { fillColor: o.accentHex || "#D94426" };
  if (o.scaleBoost) pr.scale = [o.scaleBoost, o.scaleBoost, 100];
  if (o.liftY) pr.position = [0, o.liftY, 0];

  var name = pkgAddTextAnimator(compId, layerId, {
    name: o.name || "ColorWave",
    props: pr,
    range: {
      shape: (o.shape !== undefined) ? o.shape : 6, // 6 = Smooth
      basedOn: (o.basedOn !== undefined) ? o.basedOn : 1,
      start: 0,
      end: win,
      offsetExpr: [
        'var u = clamp((time - (' + t0 + ')) / Math.max(0.01, (' + t1 + ') - (' + t0 + ')), 0, 1);',
        'var e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;',
        (-win - 4) + ' + (' + (108 + win) + ') * e;'
      ].join('\n')
    }
  });

  if (o.ctrlName) {
    var fxName = o.accentEffectName || "Accent Color";
    var dom = layerById(compId, layerId);
    dom.property("ADBE Text Properties").property("ADBE Text Animators").property(name)
      .property("ADBE Text Animator Properties").property("ADBE Text Fill Color").expression =
      'thisComp.layer("' + o.ctrlName + '").effect("' + fxName + '")("Color");';
  }
  return name;
}

/** [T22] Hollow-Outline to Solid-Ink Fill Reveal (stacked dual native Text Animators). */
function pkgAddTextHollowFill(compId, layerId, opts) {
  var o = opts || {};
  var t0 = (o.tIn0 !== undefined) ? o.tIn0 : 0.10;
  var t1 = (o.tIn1 !== undefined) ? o.tIn1 : 0.72;
  var delay = (o.fillDelay !== undefined) ? o.fillDelay : 0.18;
  var ol = (o.outLead !== undefined) ? o.outLead : 0.82;
  var od = (o.outDur !== undefined) ? o.outDur : 0.38;

  // Ensure the text layer has a crisp stroke on its source TextDocument
  var dom = layerById(compId, layerId);
  var srcProp = dom.property("ADBE Text Properties").property("ADBE Text Document");
  var td = srcProp.value;
  td.applyStroke = true;
  td.strokeOverFill = false;
  td.strokeWidth = (o.strokeWidth !== undefined) ? o.strokeWidth : 2.2;
  td.strokeColor = pkgHex(o.strokeHex || "#F4F7FA");
  srcProp.setValue(td);

  // Animator 1: Overall hollow silhouette reveal (Opacity + slight rise)
  var a1 = pkgAddTextAnimator(compId, layerId, {
    name: "HollowTrace",
    props: { opacity: 0, position: [0, (o.risePx !== undefined) ? o.risePx : 12, 0] },
    range: { shape: 2, easeHigh: 78, easeLow: 0, tIn0: t0, tIn1: t1, outLead: ol, outDur: od }
  });

  // Animator 2: Delayed Solid-Ink Fill flood (Fill Opacity 0% -> 100%)
  var a2 = pkgAddTextAnimator(compId, layerId, {
    name: "InkFlood",
    props: { fillOpacity: 0 },
    range: {
      shape: 2, easeHigh: 72, easeLow: 0,
      tIn0: t0 + delay, tIn1: t1 + delay + 0.08,
      outLead: ol + 0.12, outDur: od
    }
  });

  return { traceName: a1, floodName: a2 };
}
