// Keep a column's heading next to its value when a journal table stacks on a phone.
export const labelTableColumns = {
  name: 'label-table-columns',
  element: {
    filter: ['table'],
    visit(table, ctx) {
      const head = table.children.find(node => node.tagName === 'thead');
      const body = table.children.find(node => node.tagName === 'tbody');
      const headerRow = head?.children.find(node => node.tagName === 'tr');
      if (!headerRow || !body) return;
      const columns = headerRow.children.filter(node => node.tagName === 'th');
      const labels = columns.map(column => ctx.textContent(column).trim());
      if (!labels.length || labels.some(label => !label)) return;
      ctx.setProperty(table, 'data-labelled', 'true');
      for (const column of columns) ctx.setProperty(column, 'scope', 'col');
      for (const row of body.children.filter(node => node.tagName === 'tr')) {
        row.children.filter(node => node.tagName === 'td').forEach((cell, index) => {
          ctx.setProperty(cell, 'data-label', labels[index]);
        });
      }
    },
  },
};
