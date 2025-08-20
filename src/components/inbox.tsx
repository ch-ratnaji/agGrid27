import React, { useState, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-enterprise';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-alpine.css';
import type { ColDef, ICellRendererParams } from 'ag-grid-enterprise';

// Custom checkbox component that syncs with AG Grid selection
const CustomCheckboxRenderer: React.FC<ICellRendererParams> = ({ node, api }) => {
  // keep local selected state so the checkbox reflects selection when grid selection
  // changes externally (for example when header checkbox selects all rows)
  const [selected, setSelected] = useState<boolean>(!!node?.isSelected && node.isSelected());

  useEffect(() => {
    if (!node) return;
    const onSelectedChanged = () => {
      setSelected(!!node.isSelected && node.isSelected());
    };
    // ag-Grid rowNode event
    node.addEventListener('selectedChanged', onSelectedChanged);
    // in case selection changed before listener attached
    onSelectedChanged();
    return () => {
      node.removeEventListener('selectedChanged', onSelectedChanged);
    };
  }, [node]);

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = event.target.checked;
    if (node) {
      node.setSelected(isChecked);
    }
  };

  return (
    <input
      type="checkbox"
      checked={selected}
      onChange={handleCheckboxChange}
      style={{ margin: '0 8px' }}
    />
  );
};

// Nested data structure for proper grouping and expansion
const defaultData = [
  // Group 1: 980299175 with 3 child rows
  { itemNumber: '980299175', rowGroup: '4110', type: 'child' },
  { itemNumber: '980299175', rowGroup: '4109', type: 'child' },
  { itemNumber: '980299175', rowGroup: '4108', type: 'child' },
  
  // Group 2: 980299176 with 3 child rows
  { itemNumber: '980299176', rowGroup: '4109', type: 'child' },
  { itemNumber: '980299176', rowGroup: '4112', type: 'child' },
  { itemNumber: '980299176', rowGroup: '4113', type: 'child' },
  
  // Group 3: 980299177 with 2 child rows
  { itemNumber: '980299177', rowGroup: '4107', type: 'child' },
  { itemNumber: '980299177', rowGroup: '4106', type: 'child' },
  
  // Group 4: 980299178 with 2 child rows
  { itemNumber: '980299178', rowGroup: '4105', type: 'child' },
  { itemNumber: '980299178', rowGroup: '4104', type: 'child' },
  
  // Group 5: 980299179 with 3 child rows
  { itemNumber: '980299179', rowGroup: '4103', type: 'child' },
  { itemNumber: '980299179', rowGroup: '4102', type: 'child' },
  { itemNumber: '980299179', rowGroup: '4101', type: 'child' },
];

const columnDefs: ColDef[] = [
  {
    field: 'itemNumber',
    headerName: 'Item Number',
    rowGroup: true,
    hide: true, // Hide the original column since we'll show it in the group column
  },
  {
    headerName: 'Select',
    width: 80,
    checkboxSelection: false, // Disable default checkbox
    cellRenderer: CustomCheckboxRenderer, // Use custom checkbox
    headerCheckboxSelection: true,
    pinned: 'left',
    suppressMenu: true,
    sortable: false,
    filter: false,
  },
  {
    field: 'rowGroup',
    headerName: 'Row Group',
    minWidth: 200,
    filter: 'agTextColumnFilter', // Enterprise text filter
    floatingFilter: true,
    enableRowGroup: true,
    enablePivot: true,
    enableValue: true,
  },
  {
    field: 'itemNumber',
    headerName: 'Item Number',
    minWidth: 200,
    filter: 'agTextColumnFilter', // Enterprise text filter
    floatingFilter: true,
    enableRowGroup: true,
    enablePivot: true,
    enableValue: true,
  },
];

const autoGroupColumnDef: ColDef = {
  headerName: 'Row Group',
  minWidth: 300,
  cellRendererParams: {
    suppressCount: false, // Show count in parentheses
    innerRenderer: (params: any) => {
      // Show the group value (item number) for group rows
      return params.value;
    },
  },
  checkboxSelection: true,
  headerCheckboxSelection: true,
};

// Grid options for proper grouping and expand/collapse behavior with Enterprise features
const gridOptions = {
  animateRows: true,
  groupDefaultExpanded: 0, // Start with all groups collapsed
  groupIncludeFooter: false,
  groupIncludeTotalFooter: false,
  suppressRowClickSelection: true,
  rowSelection: 'multiple' as const,
  groupSelectsChildren: true,
  groupSelectsFiltered: true,
  groupDisplayType: 'groupRows' as const,
  
  // Enterprise features
  enableRangeSelection: true,
  enableCharts: true,
  enableAdvancedFilter: true,
  enableRangeHandle: true,
  enableFillHandle: true,
  
  // Enhanced grouping with Enterprise
  groupRowRenderer: 'agGroupCellRenderer',
  groupRowRendererParams: {
    suppressCount: false,
    checkbox: true,
    innerRenderer: (params: any) => {
      return params.value;
    },
  },
  
  autoGroupColumnDef: {
    headerName: 'Row Group',
    minWidth: 300,
    cellRendererParams: {
      suppressCount: false,
      checkbox: true,
    },
    checkboxSelection: true,
    headerCheckboxSelection: true,
    pinned: 'left',
  },
  
  // Enterprise sidebar
  sideBar: {
    toolPanels: [
      {
        id: 'columns',
        labelDefault: 'Columns',
        labelKey: 'columns',
        iconKey: 'columns',
        toolPanel: 'agColumnsToolPanel',
      },
      {
        id: 'filters',
        labelDefault: 'Filters',
        labelKey: 'filters',
        iconKey: 'filter',
        toolPanel: 'agFiltersToolPanel',
      },
    ],
    defaultToolPanel: '',
  },
};

const Inbox: React.FC = () => {
  const [rowData] = useState(defaultData);
  
  return (
    <div style={{ height: '100vh', width: '100vw', padding: '20px' }}>
      <h2 style={{ marginBottom: '20px', color: '#333' }}>Approval Inbox (13)</h2>
      <div className="ag-theme-alpine" style={{ height: 'calc(100% - 60px)', width: '100%' }}>
        <AgGridReact
          rowData={rowData}
          columnDefs={columnDefs}
          {...gridOptions}
        />
      </div>
    </div>
  );
};

export default Inbox;