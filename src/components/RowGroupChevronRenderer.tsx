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

// ----------------------
// Component
// ----------------------
const RowGroupChevronRenderer: React.FC<RowGroupChevronRendererProps> = (
  params
) => {
  const { node, value, checkbox, api } = params;

  // Header mode: ag-Grid will not pass a node for header components. When used as a
  // header component we render a checkbox that controls selectAll/deselectAll and
  // keeps the globalSelectionState in sync so cell-level checkboxes reflect changes.
  const isHeader = !node;
  // Keep globalSelectionState in sync with the grid's selection so built-in header
  // checkbox (or any external selection change) updates our renderers' local state.
  useEffect(() => {
    if (!api) return;

    const syncGlobalWithGrid = () => {
      // Rebuild globalSelectionState from the grid selection
      globalSelectionState.clear();
      api.forEachNode((n: any) => {
        const id = n.group ? `group_${n.key}` : `leaf_${n.data?.itemNumber}_${n.data?.rowGroup}`;
        if (n.isSelected && n.isSelected()) {
          globalSelectionState.set(id, true);
        }
      });
      notifySelectionChange();
    };

    // Listen for grid selection changes
    api.addEventListener?.('selectionChanged', syncGlobalWithGrid);
    // initialize once
    syncGlobalWithGrid();
    return () => api.removeEventListener?.('selectionChanged', syncGlobalWithGrid);
  }, [api]);
  if (isHeader) {
    const [headerChecked, setHeaderChecked] = useState<boolean>(false);

    // Update headerChecked whenever selection changes in the grid
    useEffect(() => {
      const updateHeader = () => {
        const total = api?.getDisplayedRowCount?.() ?? 0;
        const selected = api?.getSelectedNodes?.()?.length ?? 0;
        setHeaderChecked(total > 0 && selected === total);
      };

      api?.addEventListener?.('selectionChanged', updateHeader);
      // initialize
      updateHeader();
      return () => api?.removeEventListener?.('selectionChanged', updateHeader);
    }, [api]);

    const handleHeaderChange = (e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
      e.stopPropagation();
      if (checked) {
        api?.selectAll?.();
      } else {
        api?.deselectAll?.();
      }

      // Sync globalSelectionState to reflect the grid's selection model
      api?.forEachNode?.((n: any) => {
        const id = n.group ? `group_${n.key}` : `leaf_${n.data?.itemNumber}_${n.data?.rowGroup}`;
        if (n.isSelected?.()) setNodeSelection(id, true);
        else setNodeSelection(id, false);
      });
    };

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Checkbox checked={headerChecked} onChange={handleHeaderChange} size="small" sx={{ padding: 0, color: '#0071E9' }} />
      </div>
    );
  }

  // Unique node ID
  const nodeId = node?.group
    ? `group_${node.key}`
    : `leaf_${node.data?.itemNumber}_${node.data?.rowGroup}`;

  const [selected, setSelected] = useState<boolean>(isNodeSelected(nodeId));
  const [, force] = useState(0); // dummy state to force re-render

  // 🔔 Re-render when groups open/close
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
  const handleChevronClick = (
    e: React.MouseEvent | React.KeyboardEvent
  ) => {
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
      (child: any) =>
        `leaf_${child.data?.itemNumber}_${child.data?.rowGroup}`
    );
  };

  const handleCheckboxChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    checked: boolean
  ) => {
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

    // Sync with AG Grid selection
    node.setSelected(checked, false, false);
    if (isGroupNode && node.allLeafChildren) {
      node.allLeafChildren.forEach((child: any) =>
        child.setSelected(checked, false, false)
      );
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
          key={isExpanded ? "open" : "closed"} // 🔑 remount on toggle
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

export default RowGroupChevronRenderer;
