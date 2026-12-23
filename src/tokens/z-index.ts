const Z_INDEX = {
  OFFCANVAS: 'z-1000',
  MODAL: 'z-1010',
  DROPDOWN: 'z-1010',
  POPOVER: 'z-1010',
  TOAST_CONTAINER: 'z-1020',
} as const satisfies Record<string, string>;

export default Z_INDEX;
