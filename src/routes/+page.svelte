<script lang="ts">
    import StatNode from '$lib/components/stat/stat.svelte';
    import type { StatNode as StatNodeType } from '$lib/api/dashboard';
	import type { FilterMatchParams } from '$lib/api/filter-match-stage';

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
</script>

<StatNode node={node} filterMatchParams={filterMatchParams} />