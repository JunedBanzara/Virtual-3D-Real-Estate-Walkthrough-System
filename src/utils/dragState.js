let currentDraggingRoomTemplate = null;

export function setDraggingRoomTemplate(tpl) {
  currentDraggingRoomTemplate = tpl || null;
}

export function getDraggingRoomTemplate() {
  return currentDraggingRoomTemplate;
}
