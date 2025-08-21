import React, { useEffect, useState, useCallback } from "react";
import { Checkbox } from "@mui/material";
// Adjust import to your Chevron icon component
import Chevron from "./Chevron";
// @ts-ignore: SCSS module declaration missing
import violationStyles from "./violationChevron.module.scss";

interface RowGroupChevronRendererProps {
  node?: any;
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
  headerText?: string; // Add headerText prop
}

// ----------------------
// Global selection state
// ----------------------
const globalSelectionState = new Map<string, boolean>();
const selectionListeners = new Set<() => void>();

const addSelectionListener = (listener: () => void) => {
  selectionListeners.add(listener);
};

const removeSelectionListener = (listener: () => void) => {
  selectionListeners.delete(listener);
};

const notifySelectionChange = () => {
  selectionListeners.forEach((listener) => listener());
};

const setNodeSelection = (nodeId: string, selected: boolean) => {
  if (selected) globalSelectionState.set(nodeId, true);
  else globalSelectionState.delete(nodeId);
  notifySelectionChange();
};

const isNodeSelected = (nodeId: string): boolean =>
  globalSelectionState.has(nodeId);

// Helper function to get all leaf node IDs
const getAllLeafNodeIds = (api: any): string[] => {
  const leafIds: string[] = [];
  api?.forEachNode?.((node: any) => {
    if (!node.group) {
      leafIds.push(`leaf_${node.data?.itemNumber}_${node.data?.rowGroup}`);
    }
  });
  return leafIds;
};

// Helper function to get all group node IDs
const getAllGroupNodeIds = (api: any): string[] => {
  const groupIds: string[] = [];
  api?.forEachNode?.((node: any) => {
    if (node.group) {
      groupIds.push(`group_${node.key}`);
    }
  });
  return groupIds;
};

// ----------------------
// Component
// ----------------------
const RowGroupChevronRenderer: React.FC<RowGroupChevronRendererProps> = (params) => {
  const { node, value, checkbox, api, headerText } = params;

  // Header mode: ag-Grid will not pass a node for header components
  const isHeader = !node;

  if (isHeader) {
    const [headerChecked, setHeaderChecked] = useState<boolean>(false);
    const [headerIndeterminate, setHeaderIndeterminate] = useState<boolean>(false);

    // Update headerChecked whenever selection changes
    useEffect(() => {
      const updateHeader = () => {
        if (!api) return;
        
        const allLeafIds = getAllLeafNodeIds(api);
        const selectedLeafCount = allLeafIds.filter(id => isNodeSelected(id)).length;
        
        if (selectedLeafCount === 0) {
          setHeaderChecked(false);
          setHeaderIndeterminate(false);
        } else if (selectedLeafCount === allLeafIds.length) {
          setHeaderChecked(true);
          setHeaderIndeterminate(false);
        } else {
          setHeaderChecked(false);
          setHeaderIndeterminate(true);
        }
      };

      addSelectionListener(updateHeader);
      updateHeader(); // Initialize
      
      return () => {
        removeSelectionListener(updateHeader);
      };
    }, [api]);

    const handleHeaderChange = (e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
      e.stopPropagation();
      
      if (!api) return;
      
      // Get all node IDs
      const allLeafIds = getAllLeafNodeIds(api);
      const allGroupIds = getAllGroupNodeIds(api);
      
      if (checked) {
        // Select all
        allLeafIds.forEach(id => setNodeSelection(id, true));
        allGroupIds.forEach(id => setNodeSelection(id, true));
      } else {
        // Deselect all
        allLeafIds.forEach(id => setNodeSelection(id, false));
        allGroupIds.forEach(id => setNodeSelection(id, false));
      }
    };

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Checkbox 
          checked={headerChecked}
          indeterminate={headerIndeterminate}
          onChange={handleHeaderChange} 
          size="small" 
          sx={{ padding: 0, color: '#0071E9' }} 
        />
        <span style={{ fontWeight: 600, color: '#333' }}>
          {headerText || 'Select'}
        </span>
      </div>
    );
  }

  // Unique node ID
  const nodeId = node?.group
    ? `group_${node.key}`
    : `leaf_${node.data?.itemNumber}_${node.data?.rowGroup}`;

  const [selected, setSelected] = useState<boolean>(isNodeSelected(nodeId));
  const [, force] = useState(0); // dummy state to force re-render

  // Re-render when groups open/close
  useEffect(() => {
    const onRowGroupOpened = () => force((t) => t + 1);
    api?.addEventListener("rowGroupOpened", onRowGroupOpened);
    return () => {
      api?.removeEventListener("rowGroupOpened", onRowGroupOpened);
    };
  }, [api]);

  // Sync with global selection state
  const handleGlobalSelectionChange = useCallback(() => {
    setSelected(isNodeSelected(nodeId));
  }, [nodeId]);

  useEffect(() => {
    addSelectionListener(handleGlobalSelectionChange);
    setSelected(isNodeSelected(nodeId));
    return () => {
      removeSelectionListener(handleGlobalSelectionChange);
    };
  }, [nodeId, handleGlobalSelectionChange]);

  // Expansion state
  const isGroupNode = !!node?.group;
  const canExpand = isGroupNode && node?.allChildrenCount > 0;
  const isExpanded = !!node?.expanded;
  const showCheckbox = checkbox !== false;

  // ----------------------
  // Handlers
  // ----------------------
  const handleChevronClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!canExpand) return;

    node.setExpanded(!node.expanded);
    // Force the grid to refresh this row so the Chevron sees the new expanded state
    if (params?.api) {
      params.api.refreshCells({ rowNodes: [node], force: true });
    } else {
      api?.refreshCells({ rowNodes: [node], force: true });
    }
  };

  const getChildNodeIds = (parentNode: any): string[] => {
    if (!parentNode.allLeafChildren) return [];
    return parentNode.allLeafChildren.map(
      (child: any) => `leaf_${child.data?.itemNumber}_${child.data?.rowGroup}`
    );
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    e.stopPropagation();
    if (!node) return;

    if (isGroupNode) {
      // Group → bulk select
      setNodeSelection(nodeId, checked);
      const childIds = getChildNodeIds(node);
      childIds.forEach((childId) => setNodeSelection(childId, checked));
    } else {
      // Leaf → only this row
      setNodeSelection(nodeId, checked);
      updateParentSelection();
    }
  };

  const updateParentSelection = () => {
    if (!node?.parent?.group) return;

    const parentNodeId = `group_${node.parent.key}`;
    const childIds = getChildNodeIds(node.parent);
    const selectedChildCount = childIds.filter((childId) =>
      isNodeSelected(childId)
    ).length;

    if (selectedChildCount === 0) {
      setNodeSelection(parentNodeId, false);
    } else if (selectedChildCount === childIds.length) {
      setNodeSelection(parentNodeId, true);
    } else {
      setNodeSelection(parentNodeId, false); // no partial selection
    }
  };

  // ----------------------
  // Render
  // ----------------------

  // Leaf row
  if (!isGroupNode) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {showCheckbox && (
          <Checkbox
            checked={selected}
            onChange={handleCheckboxChange}
            size="small"
            sx={{
              padding: 0,
              color: "#0071E9",
              "&.Mui-checked": { color: "#0071E9" },
            }}
          />
        )}
        <span>{value}</span>
      </div>
    );
  }

  // Group row
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      {canExpand && (
        <Chevron
          key={isExpanded ? "open" : "closed"}
          direction={isExpanded ? "down" : "right"}
          className={violationStyles.chevron}
          onClick={handleChevronClick}
          aria-expanded={isExpanded}
        />
      )}
      {showCheckbox && (
        <Checkbox
          checked={selected}
          onChange={handleCheckboxChange}
          size="small"
          sx={{
            padding: 0,
            color: "#0071E9",
            "&.Mui-checked": { color: "#0071E9" },
          }}
        />
      )}
      <span
        onClick={handleChevronClick}
        onKeyDown={(e) => e.key === "Enter" && handleChevronClick(e)}
        tabIndex={0}
        style={{ cursor: canExpand ? "pointer" : "default" }}
        aria-label={`${isExpanded ? "expanded" : "collapsed"}. Press ENTER to ${
          isExpanded ? "collapse" : "expand"
        }`}
      >
        {value}
      </span>
    </div>
  );
};

// Export functions to access selected items
export const getSelectedItems = () => {
  const selected: { groups: string[], leafs: Array<{itemNumber: string, rowGroup: string}> } = {
    groups: [],
    leafs: []
  };
  
  globalSelectionState.forEach((_, nodeId) => {
    if (nodeId.startsWith('group_')) {
      selected.groups.push(nodeId.replace('group_', ''));
    } else if (nodeId.startsWith('leaf_')) {
      const parts = nodeId.replace('leaf_', '').split('_');
      if (parts.length >= 2) {
        selected.leafs.push({
          itemNumber: parts[0],
          rowGroup: parts.slice(1).join('_')
        });
      }
    }
  });
  
  return selected;
};

export const clearAllSelections = () => {
  globalSelectionState.clear();
  notifySelectionChange();
};

export default RowGroupChevronRenderer;