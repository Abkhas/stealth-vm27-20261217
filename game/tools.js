// Six priced tools. Every tool carries a loss, so spending is a
// decision, not a button: wash loses the medal, cedar makes the
// watch search longer after, and so on down the strip.
export const TOOLS = [
  { key: '1', name: 'wash', price: 16, loss: 'lose the medal', effect: 'plume gone 8s' },
  { key: '2', name: 'cedar smoke', price: 22, loss: 'they search 2s longer', effect: 'wardens sneeze' },
  { key: '3', name: 'onion', price: 28, loss: 'your prints deepen', effect: 'scent masked 6s' },
  { key: '4', name: 'rose water', price: 35, loss: 'purse smells sweet', effect: 'suspicion halves' },
  { key: '5', name: 'borrowed coat', price: 44, loss: 'slow in deep snow', effect: 'walk unremarked 5s' },
  { key: '6', name: 'fountain key', price: 55, loss: 'the bell rings once', effect: 'opens the side gate' },
];
export function useTool(state, index) {
  const tool = TOOLS[index];
  if (!tool || state.purse < tool.price) return null;
  state.purse -= tool.price;
  state.spent += tool.price;
  if (tool.name === 'wash') { state.washed = 8; state.medalLost = true; }
  if (tool.name === 'cedar smoke') {
    for (const w of state.wardens) { w.suspicion *= 0.4; w.state = 'wary'; }
    state.sneezed = true;
  }
  if (tool.name === 'onion') state.masked = 6;
  if (tool.name === 'rose water') {
    for (const w of state.wardens) w.suspicion *= 0.5;
  }
  if (tool.name === 'borrowed coat') state.coated = 5;
  if (tool.name === 'fountain key') state.sideGate = true;
  return tool;
}
