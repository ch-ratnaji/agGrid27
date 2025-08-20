
import React, { useMemo, useState, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-alpine.css';
import type { ColDef } from 'ag-grid-community';


// Example row data for grouped table
const rowData = [
  { country: 'United States', year: '2008', athlete: 'Michael Phelps', sport: 'Swimming', total: 8 },
  { country: 'United States', year: '2008', athlete: 'Natalie Coughlin', sport: 'Swimming', total: 6 },
  { country: 'United States', year: '2012', athlete: 'Missy Franklin', sport: 'Swimming', total: 5 },
  { country: 'Jamaica', year: '2012', athlete: 'Usain Bolt', sport: 'Athletics', total: 3 },
  { country: 'Jamaica', year: '2012', athlete: 'Yohan Blake', sport: 'Athletics', total: 2 },
  { country: 'Jamaica', year: '2008', athlete: 'Usain Bolt', sport: 'Athletics', total: 3 },
];

const columnDefs = [
  { field: 'country', rowGroup: true, hide: true },
  { field: 'year', rowGroup: true, hide: true },
  { field: 'athlete' },
  { field: 'sport' },
  { field: 'total' },
];

const defaultColDef = {
  flex: 1,
  minWidth: 100,
  sortable: true,
  resizable: true,
};


const autoGroupColumnDef = useMemo((): ColDef => ({
  headerName: 'Row Group',
  minWidth: 200,
  pinned: 'left',
  filter: false,
  resizable: true,
  headerCheckboxSelection: true,
  headerCheckboxSelectionFilteredOnly: true,
  cellRendererParams: {
    checkbox: true,
  },
  cellStyle: params => {
    if (params.node.level === 1) {
      return { paddingLeft: '32px' };
    }
    return {};
  },
}), []);

const Inbox = () => {
  return (
    <div className="ag-theme-alpine" style={{ height: 400, width: '100%' }}>
      <AgGridReact
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        autoGroupColumnDef={autoGroupColumnDef}
        groupDisplayType={'multipleColumns'}
        animateRows={true}
      />
    </div>
  );
};

export default Inbox;
