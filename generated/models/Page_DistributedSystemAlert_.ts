/* generated using openapi-typescript-codegen -- do no edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DistributedSystemAlert } from './DistributedSystemAlert';
import type { OrderItem } from './OrderItem';
export type Page_DistributedSystemAlert_ = {
    countId?: string;
    current?: number;
    maxLimit?: number;
    optimizeCountSql?: boolean;
    orders?: Array<OrderItem>;
    pages?: number;
    records?: Array<DistributedSystemAlert>;
    searchCount?: boolean;
    size?: number;
    total?: number;
};

