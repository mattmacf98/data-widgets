<script lang="ts">
    import StatNode from '$lib/components/stat/stat.svelte';
    import type { StatNode as StatNodeType } from '$lib/api/dashboard';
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

    const filterMatchParams: FilterMatchParams = {
        useHotDataStore: false,
        machineIDs: [],
        locationIDs: ["0rm03p4lnj"],
        fragmentDerivedMachineIDs: [],
        timeframe: {
            start: 'now-1h',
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
    <StatNode node={node} filterMatchParams={filterMatchParams} />
</ViamAppProvider>
