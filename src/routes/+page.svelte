<script lang="ts">
    import StatNode from '$lib/components/stat/stat.svelte';
    import DashboardTable from '$lib/components/table/table.svelte';
    import type { StatNode as StatNodeType, TableNode } from '$lib/api/dashboard';
	import type { FilterMatchParams } from '$lib/api/filter-match-stage';
	import type { TimeSeriesNode } from '$lib/api/dashboard';
	import type { Credentials } from '@viamrobotics/sdk';
	import { ViamAppProvider } from '@viamrobotics/svelte-sdk';
	import TimeSeries from '$lib/components/time-series/time-series.svelte';

    const node: StatNodeType = {
        title: 'Test Stat',
        resourceName: 'sensor',
        refetchIntervalS: 60,
        units: 'mV',
        captureMethod: 'Readings',
        window: {
            durationS: 60,
            path: 'readings.voltage_mv',
            method: {
                oneofKind: 'average',
                average: {},
            },
        },
        aggregation: {
            method: {
                oneofKind: 'average',
                average: {},
            },
        },
    };
    const tableNode: TableNode = {
        title: 'Test Table',
        resourceName: 'sensor',
        refetchIntervalS: 60,
        captureMethod: 'Readings',
        displayMethod: {
            oneofKind: undefined,
        },
    };

    const timeSeriesNode: TimeSeriesNode = {
        title: 'Test Time Series',
        lines: [
            {
                title: 'Test Line',
                resourceName: 'sensor',
                captureMethod: 'Readings',
                units: 'mV',
                window: {
                    durationS: 60,
                    path: 'readings.voltage_mv',
                    method: {
                        oneofKind: 'average',
                        average: {},
                    },
                },
                aggregation: {
                    method: {
                        oneofKind: 'none',
                        none: {},
                    },
                },
            },
        ],
        refetchIntervalS: 60,
    };

    const filterMatchParams: FilterMatchParams = {
        useHotDataStore: false,
        machineIDs: [],
        locationIDs: ["0rm03p4lnj"],
        fragmentDerivedMachineIDs: [],
        timeframe: {
            start: 'now-6h',
            end: 'now',
        },
    };

    const credentials: Credentials = {
        type: 'api-key',
        authEntity: "700cf4ae-4320-4913-8a2a-1988e26d4c2a",
        payload: "tti81kedkrgga0z60kttw29y1io6dzxv",
    };
</script>

<ViamAppProvider  credentials={credentials} serviceHost="https://app.viam.com" >
    <div class="flex flex-col gap-4 h-screen">
        <StatNode
            node={node}
            filterMatchParams={filterMatchParams}
            organizationID="04307f0a-27c7-4b60-acba-99de6528ec6f"
        />
        <TimeSeries
            node={timeSeriesNode}
            filterMatchParams={filterMatchParams}
            organizationID="04307f0a-27c7-4b60-acba-99de6528ec6f"
        />
        <div class="h-1/3 w-full">
            <DashboardTable
                node={tableNode}
                filterMatchParams={filterMatchParams}
                organizationID="04307f0a-27c7-4b60-acba-99de6528ec6f"
            />
        </div>
    </div>
</ViamAppProvider>
