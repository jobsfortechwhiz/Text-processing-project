values.forEach(
function (
value,
valueIndex
) {

const rawValue =
String(
value ?? ""
);

const escapedValue =
generatorEscapeHtml(
rawValue
);

/*
* -------------------------------------------------
* REAL HTML ID
* -------------------------------------------------
*/

const elementId =
"generated-" +
safeName +
"-" +
index +
"-" +
valueIndex;

/*
* -------------------------------------------------
* REAL HTML CLASS
* -------------------------------------------------
*/

const elementClass =
"generated-item " +
"generated-" +
safeName;

/*
* -------------------------------------------------
* INTERNAL EDITOR ID
*
* Used ONLY by the visual editor.
* It should never appear in final CSS.
* -------------------------------------------------
*/

const nodeId =
"node-" +
index +
"-" +
valueIndex;

/*
* =================================================
* SPECIAL ELEMENTS
* =================================================
*/

/*
* =========================================================
* SPECIAL HTML ELEMENTS
* =========================================================
*/

/*
* IMAGE
*/
if (tag === "img") {

lines.push(
`
<img id="${elementId}" class="${elementClass}" src="${escapedValue}" alt="${generatorEscapeHtml(key)}" data-node-id="${nodeId}">
`
    );

}

/*
 * INPUT
 */
else if (tag === "input") {

    lines.push(
        `
<label for="${elementId}">Input</label>
<input id="${elementId}" class="${elementClass}" type="${inputType}" value="${escapedValue}" data-node-id="${nodeId}">
`
    );

}

/*
 * LINK
 */
    else if (tag === "a") {

    lines.push(
        `
<a id="${elementId}" class="${elementClass}" href="${escapedValue}" data-node-id="${nodeId}">
    ${generatorEscapeHtml(key)}
</a>
`
);

}

/*
* BUTTON
*/
  else if (tag === "button") {

lines.push(
`
<button id="${elementId}" class="${elementClass}" type="button" data-node-id="${nodeId}">${escapedValue}</button>
`
);

}

/*
* TEXTAREA
*/
  else if (tag === "textarea") {

lines.push(
`
<textarea id="${elementId}" class="${elementClass}" data-node-id="${nodeId}">
    ${escapedValue}
</textarea>
`
);

}

/*
* SELECT
*/
  else if (tag === "select") {

lines.push(
`
<select id="${elementId}" class="${elementClass}" data-node-id="${nodeId}">
    `
    );

    lines.push(
        `
    <option value="${escapedValue}">${escapedValue}</option>
    `
    );

    lines.push(
        `
</select>
`
);

}

/*
* LIST
*/
  else if (tag === "ul" || tag === "ol") {

lines.push(
` `
);

values.forEach(
function (listValue) {

lines.push(
`
<li>${generatorEscapeHtml(listValue ?? "")}</li>
`
);

}
);

lines.push(
` `
);

}

/*
* VIDEO
*/
  else if (tag === "video") {

lines.push(
`
<video id="${elementId}" class="${elementClass}" controlsdata-node-id="${nodeId}">
    `
    );

    lines.push(
    `
    <source src="${escapedValue}">
    `
    );

    lines.push(
    `
</video>
`
);

}

/*
* AUDIO
*/
  else if (tag === "audio") {

lines.push(
`
<audio id="${elementId}" class="${elementClass}" controlsdata-node-id="${nodeId}">
    `
    );

    lines.push(
    `
    <source src="${escapedValue}">
    `
    );

    lines.push(
    `
</audio>
`
);

}

/*
* IFRAME
*/
  else if (tag === "iframe") {

lines.push(
`
<iframe id="${elementId}" class="${elementClass}" src="${escapedValue}" data-node-id="${nodeId}"
    title="Embedded content">
</iframe>
`
);

}

/*
* SELF-CONTAINING STRUCTURAL ELEMENTS
*/
  else {

lines.push(
` ${escapedValue}`
);

}
});