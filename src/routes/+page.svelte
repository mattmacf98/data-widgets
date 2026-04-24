<script lang="ts">
    import StatNode from '$lib/components/stat/stat.svelte';
    import DashboardTable from '$lib/components/table/table.svelte';
    import type { StatNode as StatNodeType, TableNode } from '$lib/api/dashboard';
	import type { FilterMatchParams } from '$lib/api/filter-match-stage';
	import type { Credentials } from '@viamrobotics/sdk';
	import { ViamAppProvider } from '@viamrobotics/svelte-sdk';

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

<ViamAppProvider credentials={credentials} serviceHost="https://app.viam.com">
    <div class="flex h-screen flex-col gap-4">
        <StatNode
            node={node}
            filterMatchParams={filterMatchParams}
            organizationID="04307f0a-27c7-4b60-acba-99de6528ec6f"
        />
        <div class="h-[30%] overflow-y-auto">
            <DashboardTable
                node={tableNode}
                filterMatchParams={filterMatchParams}
                organizationID="04307f0a-27c7-4b60-acba-99de6528ec6f"
            />
        </div>
    </div>
</ViamAppProvider>
