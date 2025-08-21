import React, { useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-enterprise';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-alpine.css';
import type { ColDef } from 'ag-grid-enterprise';
import RowGroupChevronRenderer from './RowGroupChevronRenderer'; // Adjust path as needed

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
    headerName: 'Row Group',
    width: 200,
    cellRenderer: RowGroupChevronRenderer,
    headerComponent: RowGroupChevronRenderer, // Add header component
    cellRendererParams: {
      checkbox: true,
  headerText: 'Row Group',
    },
    headerComponentParams: {
      checkbox: true,
      headerText: 'Row Group',
    },
    checkboxSelection: false,
    headerCheckboxSelection: false,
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

// Grid options for proper grouping and expand/collapse behavior with Enterprise features
const gridOptions = {
  animateRows: true,
  groupDefaultExpanded: 0, // Start with all groups collapsed
  groupIncludeFooter: false,
  groupIncludeTotalFooter: false,
  suppressRowClickSelection: true, // Prevent row selection on click
  rowSelection: 'none' as const, // Disable AG Grid's selection entirely
  groupSelectsChildren: false, // Disable group selection behavior
  groupSelectsFiltered: false, // Disable filtered selection behavior
  groupDisplayType: 'groupRows' as const,
  
  // Enterprise features
  enableRangeSelection: true,
  enableCharts: true,
  enableAdvancedFilter: true,
  enableRangeHandle: true,
  enableFillHandle: true,
  
  // Enhanced grouping with Enterprise - Use RowGroupChevronRenderer
  groupRowRenderer: RowGroupChevronRenderer,
  
  autoGroupColumnDef: {
    headerName: 'Row Group', // This will show "Row Group" in the header
    minWidth: 300,
    cellRenderer: RowGroupChevronRenderer,
    cellRendererParams: {
      suppressCount: false,
      checkbox: false, // Disable checkbox here since we have separate Select column
    },
    checkboxSelection: false, // Disable default checkbox
    headerCheckboxSelection: false, // Disable header checkbox here
    pinned: 'left',
    // Don't override headerComponent - let AG Grid show the default header with "Row Group" text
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