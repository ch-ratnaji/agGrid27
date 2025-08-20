import React, { useEffect, useState, useCallback } from 'react';
import { Checkbox } from '@mui/material';
// import Chevron from '../../../icons/Chevron';
// Update the import path below to the correct location of your Chevron component:
import Chevron from './Chevron'; // <-- Adjust this path as needed
// @ts-ignore: SCSS module declaration is missing/incorrect in generated d.ts
import violationStyles from './violationChevron.module.scss';

interface RowGroupChevronRendererProps {
  node: any;
  value: any;
  data: any;
  api: any;
  columnApi: any;
  context: any;
  valueFormatted: any;
  getValue: () => any;
  setValue: (value: any) => void;
  formatValue: (value: any) => any;
  refreshCell: () => void;
  checkbox?: boolean;
}

const RowGroupChevronRenderer: React.FC<RowGroupChevronRendererProps> = (params) => {
  const { node, value, checkbox, api } = params;

  // keep local selected state so the checkbox reflects selection when grid selection
  // changes externally (for example when header checkbox selects all rows)
  const [selected, setSelected] = useState<boolean>(!!node?.isSelected && node.isSelected());

  // Create a stable callback for selection change handling
  const handleSelectionChange = useCallback(() => {
    if (!node) return;
    const isNodeSelected = !!node.isSelected && node.isSelected();
    setSelected(isNodeSelected);
  }, [node]);

  useEffect(() => {
    if (!node) return;

    // Set initial state
    handleSelectionChange();

    // Add event listener for selection changes
    node.addEventListener('selectedChanged', handleSelectionChange);

    // Also listen to global selection events for better sync
    const onSelectionChanged = () => {
      handleSelectionChange();
    };

    if (api) {
      api.addEventListener('selectionChanged', onSelectionChanged);
    }

    return () => {
      node.removeEventListener('selectedChanged', handleSelectionChange);
      if (api) {
        api.removeEventListener('selectionChanged', onSelectionChanged);
      }
    };
  }, [node, api, handleSelectionChange]);

  // Force update checkbox state when component re-renders
  useEffect(() => {
    if (node) {
      const currentSelected = !!node.isSelected && node.isSelected();
      if (currentSelected !== selected) {
        setSelected(currentSelected);
      }
    }
  });

  const isGroupNode = node?.group;
  const canExpand = isGroupNode && node?.allChildrenCount > 0;
  const isExpanded = node?.expanded;
  const showCheckbox = checkbox !== false;

  const handleChevronClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (canExpand && node) {
      const wasExpanded = node.expanded;
      node.setExpanded(!wasExpanded);
      if (params.api) {
        params.api.refreshCells({ rowNodes: [node], force: true });
      }
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    e.stopPropagation();
    if (!node) return;

    if (isGroupNode) {
      // Group checkbox → bulk select/deselect all children
      node.setSelected(checked, false, true);
      if (node.allLeafChildren) {
        node.allLeafChildren.forEach((childNode: any) => {
          childNode.setSelected(checked, false, true);
        });
      }
    } else {
      // Leaf checkbox → only update this row
      node.setSelected(checked, false, true);
      updateParentSelection(node);
    }

    // Force refresh of all cells to ensure checkbox states sync
    if (params.api) {
      params.api.refreshCells({ force: true });
    }

    // Update local state immediately
    setSelected(checked);
  };

  const updateParentSelection = (leafNode: any) => {
    const parent = leafNode.parent;
    if (parent && parent.group) {
      const allChildren = parent.allLeafChildren || [];
      const selectedChildren = allChildren.filter((child: any) => child.isSelected());
      
      if (selectedChildren.length === 0) {
        parent.setSelected(false, false, true); // unselected
      } else if (selectedChildren.length === allChildren.length) {
        parent.setSelected(true, false, true); // fully selected
      } else {
        parent.setSelected(null, false, true); // indeterminate
      }

      if (parent.parent && parent.parent.group) {
        updateParentSelection(parent);
      }
    }
  };

  const renderGroupValue = () => {
    const groupByChange = node?.rowGroupColumn
      ? node.rowGroupColumn?.colDef?.headerName?.toLowerCase() === 'change'
      : node?.parent?.rowGroupColumn?.colDef?.headerName?.toLowerCase() === 'change';

    let displayValue = value;
    if (Number(value) > 0 && groupByChange) {
      displayValue = `+${value}`;
    }

    return (
      <span
        aria-label={`${isExpanded ? 'expanded' : 'collapsed'}. Press ENTER key to ${isExpanded ? 'collapse' : 'expand'}`}
        onClick={handleChevronClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            handleChevronClick(e);
          }
        }}
        tabIndex={0}
        style={{ cursor: 'pointer' }}
      >
        {displayValue}
      </span>
    );
  };

  // Render for leaf nodes
  if (!isGroupNode) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {showCheckbox && (
          <Checkbox
            checked={selected === true}
            indeterminate={selected === null}
            onChange={handleCheckboxChange}
            size="small"
            sx={{
              padding: 0,
              color: '#0071E9',
              '&.Mui-checked': { color: '#0071E9' }
            }}
          />
        )}
        <span>{value}</span>
      </div>
    );
  }

  // Render for group nodes
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      {canExpand && (
        <Chevron
          direction={isExpanded ? 'down' : 'right'}
          className={violationStyles.chevron}
          onClick={handleChevronClick}
        />
      )}
      {showCheckbox && (
        <Checkbox
          checked={selected === true}
          indeterminate={selected === null}
          onChange={handleCheckboxChange}
          size="small"
          sx={{
            padding: 0,
            color: '#0071E9',
            '&.Mui-checked': { color: '#0071E9' }
          }}
        />
      )}
      {renderGroupValue()}
    </div>
  );
};

export default RowGroupChevronRenderer;