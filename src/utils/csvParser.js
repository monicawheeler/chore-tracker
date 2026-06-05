/**
 * Converts a CSV string into an array of Chore Objects
 */
export function parseCSV(csvText) {
    const lines = csvText.split('\n').filter(line => line.trim() !== '');
    const headers = lines[0].split(',').map(h => h.trim());
    
    return lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      return headers.reduce((obj, header, index) => {
        obj[header] = values[index] || '';
        return obj;
      }, {});
    });
  }
  
  /**
   * Generates and triggers a browser download for the pre-populated CSV template
   */
  export function downloadCSVTemplate() {
    const headers = ['id', 'name', 'description', 'interval', 'target_day', 'room', 'icon_keyword'];
    const sampleRow = ['1', 'Scrub Toilets', 'Bleach and wipe down bathrooms', 'weekly', 'Thursday', 'Bathroom', 'toilet'];
    
    const csvContent = [headers.join(','), sampleRow.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'chore_tracker_template.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }