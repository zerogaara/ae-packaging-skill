// ============================================================================
// batch_instantiate.jsx (v1.1) — Batch-instantiate Packaging Comps from a Hero Template
// Load alongside lib_packaging.jsx via run_jsx `libraries`:
//   libraries: ["<abs>/scripts/lib_packaging.jsx", "<abs>/scripts/batch_instantiate.jsx"]
// Declarations ONLY (no top-level side effects). Pure ES3.
// ============================================================================

/** Find or create a top-level Project Folder by name. */
function pkgEnsureFolder(folderName) {
  for (var i = 1; i <= app.project.numItems; i++) {
    var it = app.project.item(i);
    if (it.typeName === "Folder" && it.name === folderName) {
      return it;
    }
  }
  return app.project.items.addFolder(folderName);
}

/**
 * Deep-duplicate a verified Hero packaging comp for each entry in `items`.
 *
 * Each item in `items`:
 *   {
 *     name: "LT_01_LinShen",                     // new comp name
 *     texts: { TXT_Title: "...", TXT_Subtitle: "...", TXT_Tag: "..." },
 *     accentHex: "#3B82F6",                      // optional: updates CTRL -> "Accent Color"
 *     ctrlName: "CTRL_LowerThird",               // optional: defaults to "CTRL_LowerThird"
 *     duration: 7.0                              // optional: updates comp duration (works best with Mode B responsive expressions)
 *   }
 *
 * Returns { folderName, created: [{ compId, name, updatedTexts, accentApplied }] }.
 */
function pkgBatchInstantiate(templateCompId, items, folderName) {
  var targetFolder = folderName ? pkgEnsureFolder(folderName) : null;
  var created = [];

  for (var i = 0; i < items.length; i++) {
    var spec = items[i];
    var dup = OPS.duplicate_comp({
      compId: templateCompId,
      newName: spec.name,
      deep: true
    });
    var newComp = compById(dup.id);
    if (targetFolder) {
      newComp.parentFolder = targetFolder;
    }
    if (spec.duration && spec.duration > 0) {
      OPS.set_comp({ compId: dup.id, duration: spec.duration });
    }

    var updatedTexts = [];
    if (spec.texts) {
      for (var k in spec.texts) {
        if (spec.texts.hasOwnProperty(k)) {
          var lyr = newComp.layer(k);
          if (lyr) {
            OPS.set_text({
              compId: dup.id,
              layerId: lyr.id,
              text: spec.texts[k]
            });
            updatedTexts.push(k);
          }
        }
      }
    }

    var accentApplied = false;
    if (spec.accentHex) {
      var cName = spec.ctrlName || "CTRL_LowerThird";
      var ctrlLyr = newComp.layer(cName);
      if (ctrlLyr) {
        var parade = ctrlLyr.property("ADBE Effect Parade");
        var colorFx = parade ? parade.property("Accent Color") : null;
        if (colorFx) {
          OPS.set_effect_param({
            compId: dup.id,
            layerId: ctrlLyr.id,
            effectIndex: colorFx.propertyIndex,
            paramMatchName: "ADBE Color Control-0001",
            value: pkgHex4(spec.accentHex)
          });
          accentApplied = true;
        }
      }
    }

    created.push({
      compId: dup.id,
      name: spec.name,
      updatedTexts: updatedTexts,
      accentApplied: accentApplied
    });
  }

  return {
    folderName: folderName || null,
    count: created.length,
    created: created
  };
}
