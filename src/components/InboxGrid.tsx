import React, { useCallback, useMemo, useRef, useState } from 'react';
import type { ColDef } from 'ag-grid-community';
import RowGroupChevronRenderer from './RowGroupChevronRenderer';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-enterprise';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-alpine.css';

const InboxGrid = () => {
  const containerStyle = useMemo(() => ({ width: '100%', height: '100%' }), []);
  const gridStyle = useMemo(() => ({ height: '100%', width: '100%' }), []);
  const [rowData, setRowData] = useState();
  const [columnDefs, setColumnDefs] = useState([
    { field: 'country', rowGroup: true, hide: true },
    { field: 'year', rowGroup: true, hide: true, cellStyle: { paddingLeft: '24px' } },
  { field: 'athlete' },
    { field: 'sport' },
    { field: 'gold' },
    { field: 'silver' },
    { field: 'bronze' },
    { field: 'total' }
  ]);
  const defaultColDef = useMemo(() => {
    return {
      flex: 1,
      minWidth: 100,
      sortable: true,
      resizable: true,
    };
  }, []);
  // Example implementation for disableCheckBoxOptimized
  const disableCheckBoxOptimized = (params: any) => {
    // Return true to apply the 'checkbox-disabled' class, false otherwise
    // Customize this logic as needed
    return !params.node.selectable;
  };

  const autoGroupColumnDef = useMemo((): ColDef => {
    return {
      headerName: 'Row Group',
      minWidth: 200,
      pinned: 'left',
      field: 'clubNbr',
      filter: false,
      resizable: true,
      headerCheckboxSelection: true,
      headerCheckboxSelectionFilteredOnly: true,
      cellRenderer: 'rowGroupChevronRenderer',
      cellClassRules: { 'checkbox-disabled': disableCheckBoxOptimized },
      cellRendererParams: {
        checkbox: true,
      },
      suppressDoubleClickExpand: true,
      cellStyle: (params: any) => {
        // Add left padding for the 'year' group level (level 1)
        if (params?.node?.level === 1) {
          return { paddingLeft: '64px' }; // adjust px as needed
        }
        return null;
      },
    }
  }, []);

  const onGridReady = useCallback((params) => {
    fetch('https://www.ag-grid.com/example-assets/olympic-winners.json')
      .then((resp) => resp.json())
      .then((data) => setRowData(data));
  }, []);

  return (
    <div style={containerStyle}>
      <div style={gridStyle} className="ag-theme-alpine">
        <AgGridReact
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          autoGroupColumnDef={autoGroupColumnDef}
          groupDisplayType={'singleColumn'}
          rowSelection={'multiple'}
          groupSelectsChildren={true}
            isRowSelectable={(node: any) => !node.group}
          animateRows={true}
          onGridReady={onGridReady}
          components={{ rowGroupChevronRenderer: RowGroupChevronRenderer }}
        ></AgGridReact>
      </div>
    </div>
  );
};

export default InboxGrid;