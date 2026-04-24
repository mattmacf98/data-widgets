<!--
  Displays query results in a tabular format.

  @component
-->
<script lang="ts">
import type {
  ColDef,
  FirstDataRenderedEvent,
  ValueFormatterParams,
  ValueGetterParams,
} from '@ag-grid-community/core';
import { isObject, isString } from 'lodash-es';

import { AGGridTable } from '@viamrobotics/prime-core';

import { processDataForTable } from '$lib/api/process-data-for-table';

type DataType = Record<string, unknown>;

interface Props {
  results: DataType[] | undefined;
}

const { results }: Props = $props();

// Process the data for tabular display
let flattenedData = $state<DataType[]>([]);
let headers = $state<string[]>([]);

if (results && results.length > 0) {
  const processed = processDataForTable(results);
  if (processed.error) {
    console.error('Error processing data for table.', processed.error);
  }
  flattenedData = processed.flattenedData;
  headers = processed.headers;
  console.log(flattenedData, headers);
}

// Define interfaces for AG Grid parameters to fix type issues
type GridData = Record<string, unknown>;

// Generate column definitions for AG Grid
const columnDefs: ColDef[] = $derived(
  headers.map((header) => {
    return {
      field: header,
      headerName: header,
      sortable: true,
      filter: false,
      resizable: true,
      maxWidth: 600,
      // Use valueGetter to ensure dot notation fields are accessed correctly
      valueGetter: (params: ValueGetterParams) => {
        try {
          const data = params.data as GridData | undefined;
          if (!data) return null;
          return data[header];
        } catch {
          return null;
        }
      },
      // Add value formatter to handle different data types
      valueFormatter: (params: ValueFormatterParams) => {
        const { value } = params;
        if (value === null || value === undefined) return '';
        if (isObject(value)) {
          // Ensure proper JSON stringification for objects
          try {
            return JSON.stringify(value, null, 2);
          } catch {
            return '';
          }
        } else if (isString(value)) {
          return value;
        }
        return String(value);
      },
    };
  })
);
</script>

<div class="flex h-full w-full flex-col">
  {#if results && results.length > 0 && headers.length > 0}
    <div class="h-full w-full">
      <AGGridTable
        height="100%"
        {columnDefs}
        rowData={flattenedData}
        options={{
          defaultColDef: {
            resizable: true,
          },
          onFirstDataRendered: (event: FirstDataRenderedEvent) => {
            event.api.autoSizeAllColumns(false);
          },
          headerHeight: 40,
          suppressScrollOnNewData: true,
          domLayout: 'normal',
          alwaysShowHorizontalScroll: false,
          alwaysShowVerticalScroll: false,
          suppressFieldDotNotation: true,
          suppressColumnVirtualisation: true,
          enableCellTextSelection: true,
          ensureDomOrder: true,
        }}
      />
    </div>
  {:else}
    <div class="p-4 text-center">
      <p class="text-lg font-medium">No data to display</p>
      <p class="text-sm text-gray-6">
        Run a query to see results in table format
      </p>
    </div>
  {/if}
</div>
