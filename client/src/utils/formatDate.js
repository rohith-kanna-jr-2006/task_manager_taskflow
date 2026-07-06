export const formatDate = (dateInput) => {
  if (!dateInput) return 'No due date';
  
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return 'Invalid date';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const compareDate = new Date(d);
  compareDate.setHours(0, 0, 0, 0);

  if (compareDate.getTime() === today.getTime()) {
    return 'Today';
  } else if (compareDate.getTime() === tomorrow.getTime()) {
    return 'Tomorrow';
  } else if (compareDate.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  }

  // Format standard: "Jan 12, 2026"
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const isOverdue = (dateInput, status) => {
  if (!dateInput || status === 'Completed') return false;
  
  const d = new Date(dateInput);
  const now = new Date();
  
  // Set to end of today if we want simple day comparison
  return d < now;
};
export default formatDate;
