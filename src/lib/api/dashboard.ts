//TODO: actually move proto here and generate types from it


/**
 * @generated from protobuf message dashboard.v1.StatNode
 */
export interface StatNode {
    /**
     * @generated from protobuf field: string title = 1;
     */
    title: string;
    /**
     * @generated from protobuf field: string resource_name = 2;
     */
    resourceName: string;
    /**
     * @generated from protobuf field: double refetch_interval_s = 3;
     */
    refetchIntervalS: number;
    /**
     * @generated from protobuf field: string units = 4;
     */
    units: string;
    /**
     * @generated from protobuf field: string capture_method = 5;
     */
    captureMethod: string;
    /**
     * @generated from protobuf field: dashboard.v1.WindowMethod window = 6;
     */
    window?: WindowMethod;
    /**
     * @generated from protobuf field: dashboard.v1.AggregationMethod aggregation = 7;
     */
    aggregation?: AggregationMethod;
}

/**
 * @generated from protobuf message dashboard.v1.WindowMethod
 */
export interface WindowMethod {
    /**
     * @generated from protobuf field: double duration_s = 1;
     */
    durationS: number;
    /**
     * @generated from protobuf field: string path = 2;
     */
    path: string;
    /**
     * @generated from protobuf oneof: method
     */
    method: {
        oneofKind: "none";
        /**
         * @generated from protobuf field: dashboard.v1.MethodNone none = 3;
         */
        none: MethodNone;
    } | {
        oneofKind: "count";
        /**
         * @generated from protobuf field: dashboard.v1.MethodCount count = 4;
         */
        count: MethodCount;
    } | {
        oneofKind: "average";
        /**
         * @generated from protobuf field: dashboard.v1.MethodAvg average = 5;
         */
        average: MethodAvg;
    } | {
        oneofKind: "min";
        /**
         * @generated from protobuf field: dashboard.v1.MethodMin min = 6;
         */
        min: MethodMin;
    } | {
        oneofKind: "max";
        /**
         * @generated from protobuf field: dashboard.v1.MethodMax max = 7;
         */
        max: MethodMax;
    } | {
        oneofKind: "sum";
        /**
         * @generated from protobuf field: dashboard.v1.MethodSum sum = 8;
         */
        sum: MethodSum;
    } | {
        oneofKind: "customQuery";
        /**
         * @generated from protobuf field: dashboard.v1.MethodCustomQuery custom_query = 9;
         */
        customQuery: MethodCustomQuery;
    } | {
        oneofKind: undefined;
    };
}
/**
 * @generated from protobuf message dashboard.v1.AggregationMethod
 */
export interface AggregationMethod {
    /**
     * @generated from protobuf oneof: method
     */
    method: {
        oneofKind: "none";
        /**
         * @generated from protobuf field: dashboard.v1.MethodNone none = 2;
         */
        none: MethodNone;
    } | {
        oneofKind: "count";
        /**
         * @generated from protobuf field: dashboard.v1.MethodCount count = 3;
         */
        count: MethodCount;
    } | {
        oneofKind: "average";
        /**
         * @generated from protobuf field: dashboard.v1.MethodAvg average = 4;
         */
        average: MethodAvg;
    } | {
        oneofKind: "min";
        /**
         * @generated from protobuf field: dashboard.v1.MethodMin min = 5;
         */
        min: MethodMin;
    } | {
        oneofKind: "max";
        /**
         * @generated from protobuf field: dashboard.v1.MethodMax max = 6;
         */
        max: MethodMax;
    } | {
        oneofKind: "sum";
        /**
         * @generated from protobuf field: dashboard.v1.MethodSum sum = 7;
         */
        sum: MethodSum;
    } | {
        oneofKind: "customQuery";
        /**
         * @generated from protobuf field: dashboard.v1.MethodCustomQuery custom_query = 8;
         */
        customQuery: MethodCustomQuery;
    } | {
        oneofKind: undefined;
    };
}

/**
 * @generated from protobuf message dashboard.v1.MethodNone
 */
export interface MethodNone {
}
/**
 * @generated from protobuf message dashboard.v1.MethodCount
 */
export interface MethodCount {
}
/**
 * @generated from protobuf message dashboard.v1.MethodAvg
 */
export interface MethodAvg {
}
/**
 * @generated from protobuf message dashboard.v1.MethodMin
 */
export interface MethodMin {
}
/**
 * @generated from protobuf message dashboard.v1.MethodMax
 */
export interface MethodMax {
}
/**
 * @generated from protobuf message dashboard.v1.MethodSum
 */
export interface MethodSum {
}
/**
 * @generated from protobuf message dashboard.v1.MethodCustomQuery
 */
export interface MethodCustomQuery {
    /**
     * @generated from protobuf field: repeated string stages = 1;
     */
    stages: string[];
}

/**
 * @generated from protobuf message dashboard.v1.TableNodeColumn
 */
export interface TableNodeColumn {
    /**
     * If not specified, the heading is the window method path.
     *
     * @generated from protobuf field: optional string heading = 1;
     */
    heading?: string;
    /**
     * @generated from protobuf field: string units = 2;
     */
    units: string;
    /**
     * @generated from protobuf field: optional dashboard.v1.WindowMethod window = 3;
     */
    window?: WindowMethod;
    /**
     * @generated from protobuf field: optional dashboard.v1.AggregationMethod aggregation = 4;
     */
    aggregation?: AggregationMethod;
}
/**
 * @generated from protobuf message dashboard.v1.TableNodeColumns
 */
export interface TableNodeColumns {
    /**
     * @generated from protobuf field: repeated dashboard.v1.TableNodeColumn columns = 1;
     */
    columns: TableNodeColumn[];
}
/**
 * @generated from protobuf message dashboard.v1.TableNode
 */
export interface TableNode {
    /**
     * @generated from protobuf field: string title = 1;
     */
    title: string;
    /**
     * @generated from protobuf field: string resource_name = 2;
     */
    resourceName: string;
    /**
     * @generated from protobuf field: double refetch_interval_s = 3;
     */
    refetchIntervalS: number;
    /**
     * @generated from protobuf field: string capture_method = 4;
     */
    captureMethod: string;
    /**
     * @generated from protobuf oneof: display_method
     */
    displayMethod: {
        oneofKind: "columns";
        /**
         * @generated from protobuf field: dashboard.v1.TableNodeColumns columns = 5;
         */
        columns: TableNodeColumns;
    } | {
        oneofKind: "customQuery";
        /**
         * @generated from protobuf field: dashboard.v1.MethodCustomQuery custom_query = 6;
         */
        customQuery: MethodCustomQuery;
    } | {
        oneofKind: undefined;
    };
}

/**
 * @generated from protobuf message dashboard.v1.TimeSeriesNode
 */
export interface TimeSeriesNode {
    /**
     * @generated from protobuf field: string title = 1;
     */
    title: string;
    /**
     * @generated from protobuf field: double refetch_interval_s = 2;
     */
    refetchIntervalS: number;
    /**
     * @generated from protobuf field: optional double y_axis_min = 3;
     */
    yAxisMin?: number;
    /**
     * @generated from protobuf field: optional double y_axis_max = 4;
     */
    yAxisMax?: number;
    /**
     * @generated from protobuf field: repeated dashboard.v1.TimeSeriesLine lines = 5;
     */
    lines: TimeSeriesLine[];
}
/**
 * @generated from protobuf message dashboard.v1.TimeSeriesLine
 */
export interface TimeSeriesLine {
    /**
     * @generated from protobuf field: string title = 1;
     */
    title: string;
    /**
     * @generated from protobuf field: string units = 2;
     */
    units: string;
    /**
     * @generated from protobuf field: string resource_name = 3;
     */
    resourceName: string;
    /**
     * @generated from protobuf field: string capture_method = 4;
     */
    captureMethod: string;
    /**
     * @generated from protobuf field: dashboard.v1.WindowMethod window = 5;
     */
    window?: WindowMethod;
    /**
     * @generated from protobuf field: dashboard.v1.AggregationMethod aggregation = 6;
     */
    aggregation?: AggregationMethod;
}