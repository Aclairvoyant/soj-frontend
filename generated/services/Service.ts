/* generated using openapi-typescript-codegen -- do no edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AlertOperationRequest } from '../models/AlertOperationRequest';
import type { AnnouncementAddRequest } from '../models/AnnouncementAddRequest';
import type { AnnouncementQueryRequest } from '../models/AnnouncementQueryRequest';
import type { AnnouncementUpdateRequest } from '../models/AnnouncementUpdateRequest';
import type { BaseResponse } from '../models/BaseResponse';
import type { BaseResponse_AnnouncementVO_ } from '../models/BaseResponse_AnnouncementVO_';
import type { BaseResponse_boolean_ } from '../models/BaseResponse_boolean_';
import type { BaseResponse_ContestQuestionVO_ } from '../models/BaseResponse_ContestQuestionVO_';
import type { BaseResponse_ContestRankingVO_ } from '../models/BaseResponse_ContestRankingVO_';
import type { BaseResponse_ContestSubmission_ } from '../models/BaseResponse_ContestSubmission_';
import type { BaseResponse_ContestVO_ } from '../models/BaseResponse_ContestVO_';
import type { BaseResponse_DistributedBalanceConfig_ } from '../models/BaseResponse_DistributedBalanceConfig_';
import type { BaseResponse_int_ } from '../models/BaseResponse_int_';
import type { BaseResponse_JudgeNodeVO_ } from '../models/BaseResponse_JudgeNodeVO_';
import type { BaseResponse_List_ACMContestRankingVO_ } from '../models/BaseResponse_List_ACMContestRankingVO_';
import type { BaseResponse_List_Announcement_ } from '../models/BaseResponse_List_Announcement_';
import type { BaseResponse_List_ContestQuestionVO_ } from '../models/BaseResponse_List_ContestQuestionVO_';
import type { BaseResponse_List_ContestRankingVO_ } from '../models/BaseResponse_List_ContestRankingVO_';
import type { BaseResponse_List_ContestRegistrationVO_ } from '../models/BaseResponse_List_ContestRegistrationVO_';
import type { BaseResponse_List_ContestSubmission_ } from '../models/BaseResponse_List_ContestSubmission_';
import type { BaseResponse_List_ContestVO_ } from '../models/BaseResponse_List_ContestVO_';
import type { BaseResponse_List_DistributedBalanceConfig_ } from '../models/BaseResponse_List_DistributedBalanceConfig_';
import type { BaseResponse_List_DistributedNodeMonitor_ } from '../models/BaseResponse_List_DistributedNodeMonitor_';
import type { BaseResponse_List_IOIContestRankingVO_ } from '../models/BaseResponse_List_IOIContestRankingVO_';
import type { BaseResponse_List_JudgeNodeVO_ } from '../models/BaseResponse_List_JudgeNodeVO_';
import type { BaseResponse_List_Map_string_object_ } from '../models/BaseResponse_List_Map_string_object_';
import type { BaseResponse_List_OIContestRankingVO_ } from '../models/BaseResponse_List_OIContestRankingVO_';
import type { BaseResponse_List_PermissionActionVO_ } from '../models/BaseResponse_List_PermissionActionVO_';
import type { BaseResponse_List_PermissionModuleVO_ } from '../models/BaseResponse_List_PermissionModuleVO_';
import type { BaseResponse_List_Post_ } from '../models/BaseResponse_List_Post_';
import type { BaseResponse_List_PostCommentVO_ } from '../models/BaseResponse_List_PostCommentVO_';
import type { BaseResponse_List_ProblemSetVO_ } from '../models/BaseResponse_List_ProblemSetVO_';
import type { BaseResponse_List_Question_ } from '../models/BaseResponse_List_Question_';
import type { BaseResponse_List_QuestionCommentVO_ } from '../models/BaseResponse_List_QuestionCommentVO_';
import type { BaseResponse_List_QuestionSolve_ } from '../models/BaseResponse_List_QuestionSolve_';
import type { BaseResponse_List_QuestionVO_ } from '../models/BaseResponse_List_QuestionVO_';
import type { BaseResponse_List_RoleManagementVO_ } from '../models/BaseResponse_List_RoleManagementVO_';
import type { BaseResponse_List_string_ } from '../models/BaseResponse_List_string_';
import type { BaseResponse_List_UserRatingHistoryVO_ } from '../models/BaseResponse_List_UserRatingHistoryVO_';
import type { BaseResponse_List_UserRatingVO_ } from '../models/BaseResponse_List_UserRatingVO_';
import type { BaseResponse_List_VirtualParticipationVO_ } from '../models/BaseResponse_List_VirtualParticipationVO_';
import type { BaseResponse_LoginUserVO_ } from '../models/BaseResponse_LoginUserVO_';
import type { BaseResponse_long_ } from '../models/BaseResponse_long_';
import type { BaseResponse_Map_string_object_ } from '../models/BaseResponse_Map_string_object_';
import type { BaseResponse_Map_string_string_ } from '../models/BaseResponse_Map_string_string_';
import type { BaseResponse_object_ } from '../models/BaseResponse_object_';
import type { BaseResponse_Page_AnnouncementVO_ } from '../models/BaseResponse_Page_AnnouncementVO_';
import type { BaseResponse_Page_ContestSubmission_ } from '../models/BaseResponse_Page_ContestSubmission_';
import type { BaseResponse_Page_ContestVO_ } from '../models/BaseResponse_Page_ContestVO_';
import type { BaseResponse_Page_DistributedBalanceConfig_ } from '../models/BaseResponse_Page_DistributedBalanceConfig_';
import type { BaseResponse_Page_DistributedJudgeTaskRecord_ } from '../models/BaseResponse_Page_DistributedJudgeTaskRecord_';
import type { BaseResponse_Page_DistributedSystemAlert_ } from '../models/BaseResponse_Page_DistributedSystemAlert_';
import type { BaseResponse_Page_JudgeNodeVO_ } from '../models/BaseResponse_Page_JudgeNodeVO_';
import type { BaseResponse_Page_PostVO_ } from '../models/BaseResponse_Page_PostVO_';
import type { BaseResponse_Page_ProblemSetVO_ } from '../models/BaseResponse_Page_ProblemSetVO_';
import type { BaseResponse_Page_Question_ } from '../models/BaseResponse_Page_Question_';
import type { BaseResponse_Page_QuestionSubmitVO_ } from '../models/BaseResponse_Page_QuestionSubmitVO_';
import type { BaseResponse_Page_QuestionVO_ } from '../models/BaseResponse_Page_QuestionVO_';
import type { BaseResponse_Page_User_ } from '../models/BaseResponse_Page_User_';
import type { BaseResponse_Page_UserVO_ } from '../models/BaseResponse_Page_UserVO_';
import type { BaseResponse_PermissionCheckResultVO_ } from '../models/BaseResponse_PermissionCheckResultVO_';
import type { BaseResponse_PersonalDataVO_ } from '../models/BaseResponse_PersonalDataVO_';
import type { BaseResponse_PostVO_ } from '../models/BaseResponse_PostVO_';
import type { BaseResponse_ProblemSetProgressStat_ } from '../models/BaseResponse_ProblemSetProgressStat_';
import type { BaseResponse_ProblemSetVO_ } from '../models/BaseResponse_ProblemSetVO_';
import type { BaseResponse_Question_ } from '../models/BaseResponse_Question_';
import type { BaseResponse_QuestionRunResultVO_ } from '../models/BaseResponse_QuestionRunResultVO_';
import type { BaseResponse_QuestionVO_ } from '../models/BaseResponse_QuestionVO_';
import type { BaseResponse_string_ } from '../models/BaseResponse_string_';
import type { BaseResponse_TaskQueueConfig_ } from '../models/BaseResponse_TaskQueueConfig_';
import type { BaseResponse_TaskQueueStats_ } from '../models/BaseResponse_TaskQueueStats_';
import type { BaseResponse_User_ } from '../models/BaseResponse_User_';
import type { BaseResponse_UserPermissionVO_ } from '../models/BaseResponse_UserPermissionVO_';
import type { BaseResponse_UserRatingVO_ } from '../models/BaseResponse_UserRatingVO_';
import type { BaseResponse_UserVO_ } from '../models/BaseResponse_UserVO_';
import type { BaseResponse_VirtualParticipationVO_ } from '../models/BaseResponse_VirtualParticipationVO_';
import type { BatchAlertRequest } from '../models/BatchAlertRequest';
import type { BatchRoleUpdateRequest } from '../models/BatchRoleUpdateRequest';
import type { ContestAddRequest } from '../models/ContestAddRequest';
import type { ContestQueryRequest } from '../models/ContestQueryRequest';
import type { ContestRegisterRequest } from '../models/ContestRegisterRequest';
import type { ContestUpdateRequest } from '../models/ContestUpdateRequest';
import type { CreateTestAlertRequest } from '../models/CreateTestAlertRequest';
import type { DeleteRequest } from '../models/DeleteRequest';
import type { DistributedBalanceConfig } from '../models/DistributedBalanceConfig';
import type { NodeQueryRequest } from '../models/NodeQueryRequest';
import type { NodeRegisterRequest } from '../models/NodeRegisterRequest';
import type { NodeUpdateRequest } from '../models/NodeUpdateRequest';
import type { PermissionCheckRequest } from '../models/PermissionCheckRequest';
import type { PostAddRequest } from '../models/PostAddRequest';
import type { PostCommentAddRequest } from '../models/PostCommentAddRequest';
import type { PostEditRequest } from '../models/PostEditRequest';
import type { PostFavourAddRequest } from '../models/PostFavourAddRequest';
import type { PostFavourQueryRequest } from '../models/PostFavourQueryRequest';
import type { PostQueryRequest } from '../models/PostQueryRequest';
import type { PostThumbAddRequest } from '../models/PostThumbAddRequest';
import type { PostUpdateRequest } from '../models/PostUpdateRequest';
import type { ProblemSetAddRequest } from '../models/ProblemSetAddRequest';
import type { ProblemSetQueryRequest } from '../models/ProblemSetQueryRequest';
import type { ProblemSetUpdateRequest } from '../models/ProblemSetUpdateRequest';
import type { QuestionAddRequest } from '../models/QuestionAddRequest';
import type { QuestionCommentAddRequest } from '../models/QuestionCommentAddRequest';
import type { QuestionEditRequest } from '../models/QuestionEditRequest';
import type { QuestionQueryRequest } from '../models/QuestionQueryRequest';
import type { QuestionRunRequest } from '../models/QuestionRunRequest';
import type { QuestionSubmitAddRequest } from '../models/QuestionSubmitAddRequest';
import type { QuestionSubmitQueryRequest } from '../models/QuestionSubmitQueryRequest';
import type { QuestionUpdateRequest } from '../models/QuestionUpdateRequest';
import type { RoleAddRequest } from '../models/RoleAddRequest';
import type { RolePermissionConfigRequest } from '../models/RolePermissionConfigRequest';
import type { RoleUpdateRequest } from '../models/RoleUpdateRequest';
import type { TaskListRequest } from '../models/TaskListRequest';
import type { TaskOperationRequest } from '../models/TaskOperationRequest';
import type { TaskQueueConfig } from '../models/TaskQueueConfig';
import type { UserAddRequest } from '../models/UserAddRequest';
import type { UserForgetPasswordRequest } from '../models/UserForgetPasswordRequest';
import type { UserLoginByMailRequest } from '../models/UserLoginByMailRequest';
import type { UserLoginRequest } from '../models/UserLoginRequest';
import type { UserQueryRequest } from '../models/UserQueryRequest';
import type { UserRegisterRequest } from '../models/UserRegisterRequest';
import type { UserRoleUpdateRequest } from '../models/UserRoleUpdateRequest';
import type { UserUpdateMyRequest } from '../models/UserUpdateMyRequest';
import type { UserUpdateRequest } from '../models/UserUpdateRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class Service {
    /**
     * 新增公告 (仅管理员)
     * @param announcementAddRequest announcementAddRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addAnnouncementUsingPost(
        announcementAddRequest: AnnouncementAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/announcement/add',
            body: announcementAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除公告 (仅管理员)
     * @param deleteRequest deleteRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deleteAnnouncementUsingPost(
        deleteRequest: DeleteRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/announcement/delete',
            body: deleteRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据id获取公告
     * @param id id
     * @returns BaseResponse_AnnouncementVO_ OK
     * @throws ApiError
     */
    public static getManagedAnnouncement(id: number | string): CancelablePromise<BaseResponse_AnnouncementVO_> {
        return __request(OpenAPI, { method: 'GET', url: '/api/announcement/manage/get', query: { id } });
    }
    public static listManagedAnnouncements(query: AnnouncementQueryRequest): CancelablePromise<BaseResponse_Page_AnnouncementVO_> {
        return __request(OpenAPI, { method: 'POST', url: '/api/announcement/manage/page', body: query });
    }
    public static getAnnouncementVoByIdUsingGet(
        id?: number | string,
    ): CancelablePromise<BaseResponse_AnnouncementVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/announcement/get/vo',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取所有可见的通知
     * @returns BaseResponse_List_Announcement_ OK
     * @throws ApiError
     */
    public static getAllVisibleUsingGet(): CancelablePromise<BaseResponse_List_Announcement_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/announcement/getAll',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据标题或者通知内容模糊查询
     * @param titleOrContent titleOrContent
     * @returns BaseResponse_List_Announcement_ OK
     * @throws ApiError
     */
    public static getByTitleOrContentUsingGet(
        titleOrContent?: string,
    ): CancelablePromise<BaseResponse_List_Announcement_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/announcement/getByTitleOrContent',
            query: {
                'titleOrContent': titleOrContent,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取公告列表
     * @param announcementQueryRequest announcementQueryRequest
     * @returns BaseResponse_Page_AnnouncementVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listAnnouncementVoByPageUsingPost(
        announcementQueryRequest: AnnouncementQueryRequest,
    ): CancelablePromise<BaseResponse_Page_AnnouncementVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/announcement/list/page/vo',
            body: announcementQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新公告 (仅管理员)
     * @param announcementUpdateRequest announcementUpdateRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateAnnouncementUsingPost(
        announcementUpdateRequest: AnnouncementUpdateRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/announcement/update',
            body: announcementUpdateRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * doCheckin
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static doCheckinUsingPost(): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/checkin/do',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * getCheckinList
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getCheckinListUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/checkin/list',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 新增配置
     * @param config config
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addConfigUsingPost(
        config: DistributedBalanceConfig,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/balance/config/add',
            body: config,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 批量新增或更新配置
     * @param configs configs
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchSaveOrUpdateConfigsUsingPost(
        configs: Array<DistributedBalanceConfig>,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/balance/config/batch',
            body: configs,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除配置
     * @param deleteRequest deleteRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deleteConfigUsingPost(
        deleteRequest: DeleteRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/balance/config/delete',
            body: deleteRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 批量删除配置
     * @param ids ids
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchDeleteConfigsUsingPost(
        ids: Array<number>,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/balance/config/delete/batch',
            body: ids,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据配置键删除配置
     * @param configKey configKey
     * @returns BaseResponse_boolean_ OK
     * @throws ApiError
     */
    public static deleteConfigByKeyUsingDelete(
        configKey: string,
    ): CancelablePromise<BaseResponse_boolean_> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/distributed/balance/config/key/{configKey}',
            path: {
                'configKey': configKey,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * 根据配置类型查询配置键值对映射
     * @param configType configType
     * @returns BaseResponse_Map_string_string_ OK
     * @throws ApiError
     */
    public static getConfigMapByTypeUsingGet(
        configType: string,
    ): CancelablePromise<BaseResponse_Map_string_string_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/balance/config/map/{configType}',
            path: {
                'configType': configType,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页查询配置
     * @param configKey 配置键
     * @param configType 配置类型
     * @param current 当前页
     * @param size 页大小
     * @returns BaseResponse_Page_DistributedBalanceConfig_ OK
     * @throws ApiError
     */
    public static getConfigPageUsingGet(
        configKey?: string,
        configType?: string,
        current: number = 1,
        size: number = 10,
    ): CancelablePromise<BaseResponse_Page_DistributedBalanceConfig_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/balance/config/page',
            query: {
                'configKey': configKey,
                'configType': configType,
                'current': current,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据配置类型查询配置列表
     * @param configType configType
     * @returns BaseResponse_List_DistributedBalanceConfig_ OK
     * @throws ApiError
     */
    public static getConfigsByTypeUsingGet(
        configType: string,
    ): CancelablePromise<BaseResponse_List_DistributedBalanceConfig_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/balance/config/type/{configType}',
            path: {
                'configType': configType,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取所有配置类型
     * @returns BaseResponse_List_string_ OK
     * @throws ApiError
     */
    public static getAllConfigTypesUsingGet(): CancelablePromise<BaseResponse_List_string_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/balance/config/types',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新配置
     * @param config config
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateConfigUsingPost(
        config: DistributedBalanceConfig,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/balance/config/update',
            body: config,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据配置键查询配置值
     * @param configKey configKey
     * @returns BaseResponse_string_ OK
     * @throws ApiError
     */
    public static getConfigValueUsingGet(
        configKey: string,
    ): CancelablePromise<BaseResponse_string_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/balance/config/value/{configKey}',
            path: {
                'configKey': configKey,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据ID查询配置
     * @param id id
     * @returns BaseResponse_DistributedBalanceConfig_ OK
     * @throws ApiError
     */
    public static getConfigByIdUsingGet(
        id: number | string,
    ): CancelablePromise<BaseResponse_DistributedBalanceConfig_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/balance/config/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 检查比赛访问权限
     * @param contestId contestId
     * @param password password
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static checkContestAccessUsingPost(
        contestId: number,
        password?: string,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/access/check',
            query: {
                'contestId': contestId,
                'password': password,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 创建比赛
     * @param contestAddRequest contestAddRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addContestUsingPost(
        contestAddRequest: ContestAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/add',
            body: contestAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除比赛
     * @param deleteRequest deleteRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deleteContestUsingPost(
        deleteRequest: DeleteRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/delete',
            body: deleteRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据id获取比赛
     * @param id id
     * @returns BaseResponse_ContestVO_ OK
     * @throws ApiError
     */
    public static getContestByIdUsingGet(
        id: number | string,
    ): CancelablePromise<BaseResponse_ContestVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/get/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取比赛列表
     * @param contestQueryRequest contestQueryRequest
     * @returns BaseResponse_Page_ContestVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listContestByPageUsingPost(
        contestQueryRequest: ContestQueryRequest,
    ): CancelablePromise<BaseResponse_Page_ContestVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/list/page',
            body: contestQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我的比赛报名列表
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ContestVO_ OK
     * @throws ApiError
     */
    public static getMyRegistrationsUsingGet(
        page: number = 1,
        size: number = 20,
    ): CancelablePromise<BaseResponse_List_ContestVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/my-registrations',
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我创建的比赛
     * @returns BaseResponse_List_ContestVO_ OK
     * @throws ApiError
     */
    public static getMyContestsUsingGet(): CancelablePromise<BaseResponse_List_ContestVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/my/list',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取公开比赛列表
     * @returns BaseResponse_List_ContestVO_ OK
     * @throws ApiError
     */
    public static getPublicContestsUsingGet(): CancelablePromise<BaseResponse_List_ContestVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/public/list',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取ACM正式参赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ACMContestRankingVO_ OK
     * @throws ApiError
     */
    public static getAcmOfficialRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_ACMContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/acm/official/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取ACM虚拟参赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ACMContestRankingVO_ OK
     * @throws ApiError
     */
    public static getAcmVirtualRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_ACMContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/acm/virtual/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取ACM比赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ACMContestRankingVO_ OK
     * @throws ApiError
     */
    public static getAcmRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_ACMContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/acm/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛参赛人数
     * @param contestId contestId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getParticipantCountUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/count/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 检查比赛是否封榜
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @throws ApiError
     */
    public static isFrozenUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/frozen/check/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取封榜排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ContestRankingVO_ OK
     * @throws ApiError
     */
    public static getFrozenRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_ContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/frozen/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取IOI正式参赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_IOIContestRankingVO_ OK
     * @throws ApiError
     */
    public static getIoiOfficialRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_IOIContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/ioi/official/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取IOI虚拟参赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_IOIContestRankingVO_ OK
     * @throws ApiError
     */
    public static getIoiVirtualRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_IOIContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/ioi/virtual/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取IOI比赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_IOIContestRankingVO_ OK
     * @throws ApiError
     */
    public static getIoiRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_IOIContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/ioi/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取混合排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ContestRankingVO_ OK
     * @throws ApiError
     */
    public static getMixedRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_ContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/mixed/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛正式参赛人数
     * @param contestId contestId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getOfficialParticipantCountUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/official/count/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取正式参赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ContestRankingVO_ OK
     * @throws ApiError
     */
    public static getOfficialRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_ContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/official/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取OI正式参赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_OIContestRankingVO_ OK
     * @throws ApiError
     */
    public static getOiOfficialRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_OIContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/oi/official/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取OI虚拟参赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_OIContestRankingVO_ OK
     * @throws ApiError
     */
    public static getOiVirtualRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_OIContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/oi/virtual/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取OI比赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_OIContestRankingVO_ OK
     * @throws ApiError
     */
    public static getOiRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_OIContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/oi/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新比赛所有用户排名
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateAllRankingsUsingPost(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/ranking/update/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛虚拟参赛人数
     * @param contestId contestId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getVirtualParticipantCountUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/virtual/count/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取虚拟参赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ContestRankingVO_ OK
     * @throws ApiError
     */
    public static getVirtualRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_ContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/virtual/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛排名
     * @param contestId contestId
     * @param page page
     * @param size size
     * @returns BaseResponse_List_ContestRankingVO_ OK
     * @throws ApiError
     */
    public static getContestRankingUsingGet(
        contestId: number,
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_ContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我的排名
     * @param contestId contestId
     * @returns BaseResponse_ContestRankingVO_ OK
     * @throws ApiError
     */
    public static getMyRankingUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_ContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/{contestId}/my',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户排名位置
     * @param contestId contestId
     * @param userId userId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getUserRankPositionUsingGet(
        contestId: number,
        userId: number | string,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/{contestId}/position/{userId}',
            path: {
                'contestId': contestId,
                'userId': userId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户排名
     * @param contestId contestId
     * @param userId userId
     * @returns BaseResponse_ContestRankingVO_ OK
     * @throws ApiError
     */
    public static getUserRankingUsingGet(
        contestId: number,
        userId: number | string,
    ): CancelablePromise<BaseResponse_ContestRankingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/ranking/{contestId}/user/{userId}',
            path: {
                'contestId': contestId,
                'userId': userId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我报名的比赛
     * @returns BaseResponse_List_ContestRegistrationVO_ OK
     * @throws ApiError
     */
    public static getMyRegistrationsUsingGet1(): CancelablePromise<BaseResponse_List_ContestRegistrationVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/register/my/list',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 报名比赛
     * @param contestId contestId
     * @param request request
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static registerContestUsingPost(
        contestId: number,
        request?: ContestRegisterRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/register/{contestId}',
            path: {
                'contestId': contestId,
            },
            body: request,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 取消报名
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @throws ApiError
     */
    public static unregisterContestUsingDelete(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/contest/register/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * 批量报名
     * @param contestId contestId
     * @param userIds userIds
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchRegisterUsingPost(
        contestId: number,
        userIds: Array<number>,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/register/{contestId}/batch',
            path: {
                'contestId': contestId,
            },
            body: userIds,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛报名人数
     * @param contestId contestId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getParticipantCountUsingGet1(
        contestId: number,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/register/{contestId}/count',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛报名列表
     * @param contestId contestId
     * @returns BaseResponse_List_ContestRegistrationVO_ OK
     * @throws ApiError
     */
    public static getRegistrationListUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_List_ContestRegistrationVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/register/{contestId}/list',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 检查报名状态
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @throws ApiError
     */
    public static checkRegistrationStatusUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/register/{contestId}/status',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取进行中的比赛列表
     * @returns BaseResponse_List_ContestVO_ OK
     * @throws ApiError
     */
    public static getRunningContestsUsingGet(): CancelablePromise<BaseResponse_List_ContestVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/running/list',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛统计信息
     * @param id id
     * @returns BaseResponse_ContestVO_ OK
     * @throws ApiError
     */
    public static getContestStatsUsingGet(
        id: number | string,
    ): CancelablePromise<BaseResponse_ContestVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/stats/{id}',
            path: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 批量更新比赛状态
     * @param contestIds contestIds
     * @param status status
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchUpdateContestStatusUsingPost(
        contestIds: Array<number | string>,
        status: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/status/batch-update',
            query: {
                'contestIds': contestIds,
                'status': status,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新比赛状态
     * @param contestId contestId
     * @param status status
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateContestStatusUsingPost(
        contestId: number,
        status: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/status/update',
            query: {
                'contestId': contestId,
                'status': status,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取比赛所有提交记录
     * @param contestId contestId
     * @param current current
     * @param language language
     * @param questionId questionId
     * @param size size
     * @param status status
     * @returns BaseResponse_Page_ContestSubmission_ OK
     * @throws ApiError
     */
    public static getAllContestSubmissionsUsingGet(
        contestId: number,
        current: number = 1,
        language?: string,
        questionId?: number | string,
        size: number = 20,
        status?: number,
        username?: string,
    ): CancelablePromise<BaseResponse_Page_ContestSubmission_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/all/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'current': current,
                'language': language,
                'questionId': questionId,
                'size': size,
                'status': status,
                'username': username,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户最佳提交
     * @param contestId contestId
     * @param questionId questionId
     * @returns BaseResponse_ContestSubmission_ OK
     * @throws ApiError
     */
    public static getUserBestSubmissionUsingGet(
        contestId: number,
        questionId: number | string,
    ): CancelablePromise<BaseResponse_ContestSubmission_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/best/{contestId}/{questionId}',
            path: {
                'contestId': contestId,
                'questionId': questionId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛所有提交记录
     * @param contestId contestId
     * @returns BaseResponse_List_ContestSubmission_ OK
     * @throws ApiError
     */
    public static getContestSubmissionsUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_List_ContestSubmission_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/contest/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取提交详情
     * @param submissionId submissionId
     * @returns BaseResponse_ContestSubmission_ OK
     * @throws ApiError
     */
    public static getSubmissionDetailUsingGet(
        submissionId: number | string,
    ): CancelablePromise<BaseResponse_ContestSubmission_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/detail/{submissionId}',
            path: {
                'submissionId': submissionId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 提交比赛题目
     * @param contestId contestId
     * @param submitRequest submitRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static submitContestQuestionUsingPost(
        contestId: number,
        submitRequest: QuestionSubmitAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/submit/do',
            query: {
                'contestId': contestId,
            },
            body: submitRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取当前登录用户在比赛中的提交记录（分页）
     * @param contestId contestId
     * @param current current
     * @param questionId questionId
     * @param size size
     * @returns BaseResponse_Page_ContestSubmission_ OK
     * @throws ApiError
     */
    public static getMySubmissionsUsingGet(
        contestId: number,
        current: number = 1,
        questionId?: number | string,
        size: number = 10,
    ): CancelablePromise<BaseResponse_Page_ContestSubmission_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/my/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: {
                'current': current,
                'questionId': questionId,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取题目提交记录
     * @param contestId contestId
     * @param questionId questionId
     * @returns BaseResponse_List_ContestSubmission_ OK
     * @throws ApiError
     */
    public static getQuestionSubmissionsUsingGet(
        contestId: number,
        questionId: number | string,
    ): CancelablePromise<BaseResponse_List_ContestSubmission_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/question/{contestId}/{questionId}',
            path: {
                'contestId': contestId,
                'questionId': questionId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛提交统计
     * @param contestId contestId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getSubmissionStatsUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/stats/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户提交统计
     * @param contestId contestId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getUserSubmissionStatsUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/user-stats/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户在比赛中的提交记录
     * @param contestId contestId
     * @returns BaseResponse_List_ContestSubmission_ OK
     * @throws ApiError
     */
    public static getUserSubmissionsUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_List_ContestSubmission_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/submit/user/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取即将开始的比赛列表
     * @param hours hours
     * @returns BaseResponse_List_ContestVO_ OK
     * @throws ApiError
     */
    public static getUpcomingContestsUsingGet(
        hours: number = 24,
    ): CancelablePromise<BaseResponse_List_ContestVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/upcoming/list',
            query: {
                'hours': hours,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新比赛
     * @param contestUpdateRequest contestUpdateRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateContestUsingPost(
        contestUpdateRequest: ContestUpdateRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/update',
            body: contestUpdateRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 检查是否可以开始虚拟参赛
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @throws ApiError
     */
    public static canStartVirtualParticipationUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/virtual/can-start/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛虚拟参赛人数
     * @param contestId contestId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getVirtualParticipantCountUsingGet1(
        contestId: number,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/virtual/count/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取虚拟参赛详情
     * @param contestId contestId
     * @returns BaseResponse_VirtualParticipationVO_ OK
     * @throws ApiError
     */
    public static getVirtualParticipationDetailUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_VirtualParticipationVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/virtual/detail/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 结束虚拟参赛
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static endVirtualParticipationUsingPost(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/virtual/end/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取虚拟参赛列表
     * @param contestId contestId
     * @returns BaseResponse_List_VirtualParticipationVO_ OK
     * @throws ApiError
     */
    public static getVirtualParticipationListUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_List_VirtualParticipationVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/virtual/list/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我的虚拟参赛列表
     * @returns BaseResponse_List_VirtualParticipationVO_ OK
     * @throws ApiError
     */
    public static getMyVirtualParticipationsUsingGet(): CancelablePromise<BaseResponse_List_VirtualParticipationVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/virtual/my/list',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 开始虚拟参赛
     * @param contestId contestId
     * @returns BaseResponse_VirtualParticipationVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static startVirtualParticipationUsingPost(
        contestId: number,
        password?: string,
        duration?: number,
    ): CancelablePromise<BaseResponse_VirtualParticipationVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/contest/virtual/start/{contestId}',
            path: {
                'contestId': contestId,
            },
            query: { password, duration },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 检查虚拟参赛状态
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @throws ApiError
     */
    public static checkVirtualParticipationStatusUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/virtual/status/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户虚拟参赛次数
     * @param userId userId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getUserVirtualParticipationCountUsingGet(
        userId: number | string,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/virtual/user-count/{userId}',
            path: {
                'userId': userId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛单个题目详情
     * @param contestId contestId
     * @param questionId questionId
     * @returns BaseResponse_ContestQuestionVO_ OK
     * @throws ApiError
     */
    public static getContestQuestionUsingGet(
        contestId: number,
        questionId: number | string,
    ): CancelablePromise<BaseResponse_ContestQuestionVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/{contestId}/question/{questionId}',
            path: {
                'contestId': contestId,
                'questionId': questionId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛题目列表
     * @param contestId contestId
     * @returns BaseResponse_List_ContestQuestionVO_ OK
     * @throws ApiError
     */
    public static getContestQuestionsUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_List_ContestQuestionVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/{contestId}/questions',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 管理员获取比赛题目列表
     * @param contestId contestId
     * @returns BaseResponse_List_ContestQuestionVO_ OK
     * @throws ApiError
     */
    public static getContestQuestionsForAdminUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_List_ContestQuestionVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/{contestId}/questions/admin',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛题目数量
     * @param contestId contestId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getContestQuestionCountUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/contest/{contestId}/questions/count',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 批量处理告警
     * @param batchRequest batchRequest
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchHandleAlertsUsingPost(
        batchRequest: BatchAlertRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/alert/batch/handle',
            body: batchRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 批量忽略告警
     * @param batchRequest batchRequest
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchIgnoreAlertsUsingPost(
        batchRequest: BatchAlertRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/alert/batch/ignore',
            body: batchRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取告警枚举值
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getAlertEnumsUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/alert/enums',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 处理告警
     * @param alertId alertId
     * @param operationRequest operationRequest
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static handleAlertUsingPost(
        alertId: number | string,
        operationRequest?: AlertOperationRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/alert/handle/{alertId}',
            path: {
                'alertId': alertId,
            },
            body: operationRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 忽略告警
     * @param alertId alertId
     * @param operationRequest operationRequest
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static ignoreAlertUsingPost(
        alertId: number | string,
        operationRequest?: AlertOperationRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/alert/ignore/{alertId}',
            path: {
                'alertId': alertId,
            },
            body: operationRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取告警列表
     * @param alertLevel alertLevel
     * @param alertType alertType
     * @param current current
     * @param nodeId nodeId
     * @param pageSize pageSize
     * @param status status
     * @returns BaseResponse_Page_DistributedSystemAlert_ OK
     * @throws ApiError
     */
    public static getAlertListUsingGet(
        alertLevel?: number,
        alertType?: string,
        current: number = 1,
        nodeId?: string,
        pageSize: number = 10,
        status?: number,
    ): CancelablePromise<BaseResponse_Page_DistributedSystemAlert_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/alert/list',
            query: {
                'alertLevel': alertLevel,
                'alertType': alertType,
                'current': current,
                'nodeId': nodeId,
                'pageSize': pageSize,
                'status': status,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取告警统计数据
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getAlertStatsUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/alert/stats',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取节点告警统计
     * @param nodeId nodeId
     * @returns BaseResponse_List_Map_string_object_ OK
     * @throws ApiError
     */
    public static getAlertStatsByNodeIdUsingGet(
        nodeId: string,
    ): CancelablePromise<BaseResponse_List_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/alert/stats/node/{nodeId}',
            path: {
                'nodeId': nodeId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取时间范围内的告警统计
     * @param endTime endTime
     * @param startTime startTime
     * @returns BaseResponse_List_Map_string_object_ OK
     * @throws ApiError
     */
    public static getAlertStatsByTimeRangeUsingGet(
        endTime: string,
        startTime: string,
    ): CancelablePromise<BaseResponse_List_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/alert/stats/range',
            query: {
                'endTime': endTime,
                'startTime': startTime,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 创建测试告警
     * @param testAlertRequest testAlertRequest
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static createTestAlertUsingPost(
        testAlertRequest: CreateTestAlertRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/alert/test/create',
            body: testAlertRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取告警详情
     * @param alertId alertId
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getAlertDetailUsingGet(
        alertId: number | string,
    ): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/alert/{alertId}',
            path: {
                'alertId': alertId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 批量测试策略
     * @param strategyName strategyName
     * @param language language
     * @param testCount testCount
     * @returns BaseResponse_Map_string_object_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchTestStrategyUsingPost(
        strategyName: string,
        language?: string,
        testCount: number = 10,
    ): CancelablePromise<BaseResponse_Map_string_object_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/balance/batch-test',
            query: {
                'language': language,
                'strategyName': strategyName,
                'testCount': testCount,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取所有负载均衡策略
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getAllStrategiesUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/balance/strategies',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取策略详情
     * @param strategyName strategyName
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getStrategyDetailUsingGet(
        strategyName: string,
    ): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/balance/strategy/{strategyName}',
            path: {
                'strategyName': strategyName,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 测试负载均衡策略
     * @param strategyName strategyName
     * @param language language
     * @param taskId taskId
     * @returns BaseResponse_Map_string_object_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static testStrategyUsingPost(
        strategyName: string,
        language?: string,
        taskId?: number | string,
    ): CancelablePromise<BaseResponse_Map_string_object_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/balance/test',
            query: {
                'language': language,
                'strategyName': strategyName,
                'taskId': taskId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 清理过期监控数据
     * @param retentionDays retentionDays
     * @returns BaseResponse_Map_string_object_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static cleanupExpiredDataUsingPost(
        retentionDays: number = 7,
    ): CancelablePromise<BaseResponse_Map_string_object_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/monitor/cleanup',
            query: {
                'retentionDays': retentionDays,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 手动触发监控数据收集
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static manualCollectMonitorDataUsingPost(): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/monitor/collect',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取节点历史监控数据
     * @param nodeId nodeId
     * @param limit limit
     * @returns BaseResponse_List_DistributedNodeMonitor_ OK
     * @throws ApiError
     */
    public static getNodeHistoryMonitorDataUsingGet(
        nodeId: string,
        limit: number = 100,
    ): CancelablePromise<BaseResponse_List_DistributedNodeMonitor_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/monitor/history/{nodeId}',
            path: {
                'nodeId': nodeId,
            },
            query: {
                'limit': limit,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取指定时间范围的监控数据
     * @param endTime endTime
     * @param nodeId nodeId
     * @param startTime startTime
     * @returns BaseResponse_List_DistributedNodeMonitor_ OK
     * @throws ApiError
     */
    public static getMonitorDataByTimeRangeUsingGet(
        endTime: string,
        nodeId: string,
        startTime: string,
    ): CancelablePromise<BaseResponse_List_DistributedNodeMonitor_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/monitor/range/{nodeId}',
            path: {
                'nodeId': nodeId,
            },
            query: {
                'endTime': endTime,
                'startTime': startTime,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取所有节点实时监控数据
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getRealtimeMonitorDataUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/monitor/realtime',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取指定节点实时监控数据
     * @param nodeId nodeId
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getNodeRealtimeMonitorDataUsingGet(
        nodeId: string,
    ): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/monitor/realtime/{nodeId}',
            path: {
                'nodeId': nodeId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取监控统计数据
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getMonitorStatsUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/monitor/stats',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 创建节点
     * @param nodeRegisterRequest nodeRegisterRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    /** Read-only HTTP probe; never writes a node heartbeat. */
    public static pingNodeUsingPost(nodeId: string): CancelablePromise<BaseResponse_boolean_> {
        return __request(OpenAPI, { method: 'POST', url: '/api/distributed/node/ping', query: { nodeId } });
    }
    public static addNodeUsingPost(
        nodeRegisterRequest: NodeRegisterRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/add',
            body: nodeRegisterRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除节点
     * @param deleteRequest deleteRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deleteNodeUsingPost(
        deleteRequest: DeleteRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/delete',
            body: deleteRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取异常节点列表
     * @returns BaseResponse_List_JudgeNodeVO_ OK
     * @throws ApiError
     */
    public static getErrorNodesUsingGet(): CancelablePromise<BaseResponse_List_JudgeNodeVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/node/error',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据id获取节点
     * @param id id
     * @returns BaseResponse_JudgeNodeVO_ OK
     * @throws ApiError
     */
    public static getNodeByIdUsingGet(
        id?: number | string,
    ): CancelablePromise<BaseResponse_JudgeNodeVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/node/get',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 节点心跳上报
     * @param nodeId nodeId
     * @param activeTasks activeTasks
     * @param cpuUsage cpuUsage
     * @param diskUsage diskUsage
     * @param memoryUsage memoryUsage
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static heartbeatUsingPost(
        nodeId: string,
        activeTasks?: number,
        cpuUsage?: number,
        diskUsage?: number,
        memoryUsage?: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/heartbeat',
            query: {
                'activeTasks': activeTasks,
                'cpuUsage': cpuUsage,
                'diskUsage': diskUsage,
                'memoryUsage': memoryUsage,
                'nodeId': nodeId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取节点列表
     * @param nodeQueryRequest nodeQueryRequest
     * @returns BaseResponse_Page_JudgeNodeVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listNodeByPageUsingPost(
        nodeQueryRequest: NodeQueryRequest,
    ): CancelablePromise<BaseResponse_Page_JudgeNodeVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/list/page',
            body: nodeQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 强制下线节点
     * @param nodeId nodeId
     * @param reason reason
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static offlineNodeUsingPost(
        nodeId: string,
        reason?: string,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/offline',
            query: {
                'nodeId': nodeId,
                'reason': reason,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取在线节点列表
     * @returns BaseResponse_List_JudgeNodeVO_ OK
     * @throws ApiError
     */
    public static getOnlineNodesUsingGet(): CancelablePromise<BaseResponse_List_JudgeNodeVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/node/online',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 手动恢复异常节点
     * @param nodeId nodeId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static recoverErrorNodeUsingPost(
        nodeId: string,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/recover',
            query: {
                'nodeId': nodeId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 批量恢复异常节点
     * @param nodeIds nodeIds
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchRecoverErrorNodesUsingPost(
        nodeIds: Array<string>,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/recover/batch',
            body: nodeIds,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 启用/禁用节点
     * @param enabled enabled
     * @param nodeId nodeId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static toggleNodeUsingPost(
        enabled: boolean,
        nodeId: string,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/toggle',
            query: {
                'enabled': enabled,
                'nodeId': nodeId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新节点
     * @param nodeUpdateRequest nodeUpdateRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateNodeUsingPost(
        nodeUpdateRequest: NodeUpdateRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/node/update',
            body: nodeUpdateRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 取消任务
     * @param taskOperationRequest taskOperationRequest
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static cancelTaskUsingPost(
        taskOperationRequest: TaskOperationRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/cancel',
            body: taskOperationRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取任务列表
     * @param taskListRequest taskListRequest
     * @returns BaseResponse_Page_DistributedJudgeTaskRecord_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static getTaskListUsingPost(
        taskListRequest: TaskListRequest,
    ): CancelablePromise<BaseResponse_Page_DistributedJudgeTaskRecord_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/list',
            body: taskListRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取MQ运行时配置
     * @returns BaseResponse_object_ OK
     * @throws ApiError
     */
    public static getMqRuntimeConfigUsingGet(): CancelablePromise<BaseResponse_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/task/mq/config',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新MQ运行时配置
     * @param configMap configMap
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateMqRuntimeConfigUsingPost(
        configMap: any,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/mq/config',
            body: configMap,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 重置MQ配置到默认值
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static resetMqConfigToDefaultUsingPost(): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/mq/config/reset',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 清理已完成任务
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static clearCompletedTasksUsingPost(): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/queue/clear-completed',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取队列配置
     * @returns BaseResponse_TaskQueueConfig_ OK
     * @throws ApiError
     */
    public static getTaskQueueConfigUsingGet(): CancelablePromise<BaseResponse_TaskQueueConfig_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/task/queue/config',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新队列配置
     * @param config config
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateTaskQueueConfigUsingPost(
        config: TaskQueueConfig,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/queue/config',
            body: config,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 暂停任务队列
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static pauseTaskQueueUsingPost(): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/queue/pause',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 恢复任务队列
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static resumeTaskQueueUsingPost(): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/queue/resume',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取任务队列统计数据
     * @returns BaseResponse_TaskQueueStats_ OK
     * @throws ApiError
     */
    public static getTaskQueueStatsUsingGet(): CancelablePromise<BaseResponse_TaskQueueStats_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/distributed/task/queue/stats',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 重试任务
     * @param taskOperationRequest taskOperationRequest
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static retryTaskUsingPost(
        taskOperationRequest: TaskOperationRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/distributed/task/retry',
            body: taskOperationRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取临时文件访问链接
     * @param key key
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static getTempAccessUsingPost(
        key?: string,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/file/tmp',
            query: {
                'key': key,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 上传文件
     * @param file file
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static uploadUsingPost(
        file: Blob,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/file/upload',
            formData: {
                'file': file,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取迁移指导
     * @returns BaseResponse_string_ OK
     * @throws ApiError
     */
    public static getMigrationGuideUsingGet(): CancelablePromise<BaseResponse_string_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/migration/guide',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 扫描@AuthCheck使用情况
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static scanAuthCheckUsageUsingPost(): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/migration/scan',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取权限操作列表
     * @param moduleCode moduleCode
     * @returns BaseResponse_List_PermissionActionVO_ OK
     * @throws ApiError
     */
    public static getActionListUsingGet(
        moduleCode?: string,
    ): CancelablePromise<BaseResponse_List_PermissionActionVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/action/list',
            query: {
                'moduleCode': moduleCode,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 清理指定类型权限缓存
     * @param type 缓存类型
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static clearPermissionCacheUsingPost(
        type: 'user' | 'role' | 'resource' | 'all',
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/permission/cache/clear/{type}',
            path: {
                'type': type,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取单个缓存详情
     * @param cacheKey 缓存键
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getCacheDetailUsingGet(
        cacheKey: string,
    ): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/cache/detail',
            query: {
                'cacheKey': cacheKey,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 清理单个缓存
     * @param cacheKey 缓存键
     * @returns BaseResponse_string_ OK
     * @throws ApiError
     */
    public static clearSingleCacheUsingDelete(
        cacheKey: string,
    ): CancelablePromise<BaseResponse_string_> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/permission/cache/single',
            query: {
                'cacheKey': cacheKey,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * 获取权限缓存统计信息
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getCacheStatsUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/cache/stats',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 权限缓存预热
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static warmUpCacheUsingPost(): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/permission/cache/warmup',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 检查用户权限
     * @param request request
     * @returns BaseResponse_PermissionCheckResultVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static checkUserPermissionUsingPost(
        request: PermissionCheckRequest,
    ): CancelablePromise<BaseResponse_PermissionCheckResultVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/permission/check',
            body: request,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 导出操作日志
     * @param current
     * @param endTime
     * @param operationResult
     * @param operationType
     * @param operatorId
     * @param operatorName
     * @param pageSize
     * @param sortField
     * @param sortOrder
     * @param startTime
     * @param targetType
     * @param format format
     * @returns BaseResponse_string_ OK
     * @throws ApiError
     */
    public static exportOperationLogsUsingGet(
        current?: number,
        endTime?: string,
        operationResult?: number,
        operationType?: string,
        operatorId?: number,
        operatorName?: string,
        pageSize?: number,
        sortField?: string,
        sortOrder?: string,
        startTime?: string,
        targetType?: string,
        format: string = 'csv',
        targetName?: string,
    ): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            responseType: 'blob',
            method: 'GET',
            url: '/api/permission/log/export',
            query: {
                'targetName': targetName,
                'current': current,
                'endTime': endTime,
                'operationResult': operationResult,
                'operationType': operationType,
                'operatorId': operatorId,
                'operatorName': operatorName,
                'pageSize': pageSize,
                'sortField': sortField,
                'sortOrder': sortOrder,
                'startTime': startTime,
                'targetType': targetType,
                'format': format,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取操作日志列表
     * @param current
     * @param endTime
     * @param operationResult
     * @param operationType
     * @param operatorId
     * @param operatorName
     * @param pageSize
     * @param sortField
     * @param sortOrder
     * @param startTime
     * @param targetType
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getOperationLogListUsingGet(
        current?: number,
        endTime?: string,
        operationResult?: number,
        operationType?: string,
        operatorId?: number,
        operatorName?: string,
        pageSize?: number,
        sortField?: string,
        sortOrder?: string,
        startTime?: string,
        targetType?: string,
        targetName?: string,
    ): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/log/list',
            query: {
                'targetName': targetName,
                'current': current,
                'endTime': endTime,
                'operationResult': operationResult,
                'operationType': operationType,
                'operatorId': operatorId,
                'operatorName': operatorName,
                'pageSize': pageSize,
                'sortField': sortField,
                'sortOrder': sortOrder,
                'startTime': startTime,
                'targetType': targetType,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取权限模块列表
     * @returns BaseResponse_List_PermissionModuleVO_ OK
     * @throws ApiError
     */
    public static getModuleListUsingGet(): CancelablePromise<BaseResponse_List_PermissionModuleVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/module/list',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 创建角色
     * @param request request
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static createRoleUsingPost(
        request: RoleAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/permission/role',
            body: request,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取角色列表
     * @returns BaseResponse_List_RoleManagementVO_ OK
     * @throws ApiError
     */
    public static getRoleListUsingGet(): CancelablePromise<BaseResponse_List_RoleManagementVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/role/list',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 修改角色
     * @param roleId 角色ID
     * @param request request
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateRoleUsingPut(
        roleId: number,
        request: RoleUpdateRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/permission/role/{roleId}',
            path: {
                'roleId': roleId,
            },
            body: request,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除角色
     * @param roleId 角色ID
     * @returns BaseResponse_string_ OK
     * @throws ApiError
     */
    public static deleteRoleUsingDelete(
        roleId: number,
    ): CancelablePromise<BaseResponse_string_> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/permission/role/{roleId}',
            path: {
                'roleId': roleId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * 获取指定角色的权限操作列表
     * @param roleId 角色ID
     * @returns BaseResponse_List_PermissionActionVO_ OK
     * @throws ApiError
     */
    public static getRoleActionsUsingGet(
        roleId: number,
    ): CancelablePromise<BaseResponse_List_PermissionActionVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/role/{roleId}/actions',
            path: {
                'roleId': roleId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 配置角色权限
     * @param roleId 角色ID
     * @param request request
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static configureRolePermissionsUsingPost(
        roleId: number,
        request: RolePermissionConfigRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/permission/role/{roleId}/actions',
            path: {
                'roleId': roleId,
            },
            body: request,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 批量修改用户角色
     * @param request request
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static batchUpdateUserRolesUsingPost(
        request: BatchRoleUpdateRequest,
    ): CancelablePromise<{code?: number; message?: string; data?: {succeeded: string[]; failed: {userId: string; reason: string}[]}}> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/permission/user/batch-role',
            body: request,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户权限列表
     * @param current
     * @param pageSize
     * @param roleCode
     * @param sortField
     * @param sortOrder
     * @param userAccount
     * @param userName
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getUserPermissionListUsingGet(
        current?: number,
        pageSize?: number,
        roleCode?: string,
        sortField?: string,
        sortOrder?: string,
        userAccount?: string,
        userName?: string,
    ): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/user/list',
            query: {
                'current': current,
                'pageSize': pageSize,
                'roleCode': roleCode,
                'sortField': sortField,
                'sortOrder': sortOrder,
                'userAccount': userAccount,
                'userName': userName,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户权限信息
     * @param userId 用户ID
     * @returns BaseResponse_UserPermissionVO_ OK
     * @throws ApiError
     */
    public static getUserPermissionsUsingGet(
        userId: number | string,
    ): CancelablePromise<BaseResponse_UserPermissionVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/permission/user/{userId}',
            path: {
                'userId': userId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 修改用户角色
     * @param userId 用户ID
     * @param request request
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateUserRoleUsingPut(
        userId: number | string,
        request: UserRoleUpdateRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/permission/user/{userId}/role',
            path: {
                'userId': userId,
            },
            body: request,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 新增帖子
     * @param postAddRequest postAddRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addPostUsingPost(
        postAddRequest: PostAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post/add',
            body: postAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 新增帖子评论
     * @param postCommentAddRequest postCommentAddRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addCommentUsingPost(
        postCommentAddRequest: PostCommentAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post/addComment',
            body: postCommentAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除帖子
     * @param deleteRequest deleteRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deletePostUsingPost(
        deleteRequest: DeleteRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post/delete',
            body: deleteRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除帖子评论
     * @param deleteRequest deleteRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deleteCommentUsingPost(
        deleteRequest: DeleteRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post/deleteComment',
            body: deleteRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 编辑帖子
     * @param postEditRequest postEditRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static editPostUsingPost(
        postEditRequest: PostEditRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post/edit',
            body: postEditRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据id获取帖子
     * @param id id
     * @returns BaseResponse_PostVO_ OK
     * @throws ApiError
     */
    public static getPostVoByIdUsingGet(
        id?: number | string,
    ): CancelablePromise<BaseResponse_PostVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/post/get/vo',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取所有帖子
     * @returns BaseResponse_List_Post_ OK
     * @throws ApiError
     */
    public static getAllUsingGet(): CancelablePromise<BaseResponse_List_Post_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/post/getAll',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据标题或者帖子内容模糊查询
     * @param titleOrContent titleOrContent
     * @returns BaseResponse_List_Post_ OK
     * @throws ApiError
     */
    public static getByTitleOrContentUsingGet1(
        titleOrContent?: string,
    ): CancelablePromise<BaseResponse_List_Post_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/post/getByTitleOrContent',
            query: {
                'titleOrContent': titleOrContent,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取帖子评论
     * @param postId postId
     * @returns BaseResponse_List_PostCommentVO_ OK
     * @throws ApiError
     */
    public static getCommentUsingGet(
        postId?: number | string,
    ): CancelablePromise<BaseResponse_List_PostCommentVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/post/getComment',
            query: {
                'postId': postId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取帖子列表
     * @param postQueryRequest postQueryRequest
     * @returns BaseResponse_Page_PostVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listPostVoByPageUsingPost(
        postQueryRequest: PostQueryRequest,
    ): CancelablePromise<BaseResponse_Page_PostVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post/list/page/vo',
            body: postQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取当前用户创建的帖子列表
     * @param postQueryRequest postQueryRequest
     * @returns BaseResponse_Page_PostVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listMyPostVoByPageUsingPost(
        postQueryRequest: PostQueryRequest,
    ): CancelablePromise<BaseResponse_Page_PostVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post/my/list/page/vo',
            body: postQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新帖子(仅管理员)
     * @param postUpdateRequest postUpdateRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updatePostUsingPost(
        postUpdateRequest: PostUpdateRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post/update',
            body: postUpdateRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 收藏 / 取消收藏
     * @param postFavourAddRequest postFavourAddRequest
     * @returns BaseResponse_int_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static doPostFavourUsingPost(
        postFavourAddRequest: PostFavourAddRequest,
    ): CancelablePromise<BaseResponse_int_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post_favour/',
            body: postFavourAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 检查是否已收藏
     * @param postId postId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static checkFavourUsingPost(
        postId: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post_favour/check/{postId}',
            path: {
                'postId': postId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户收藏的帖子列表
     * @param postFavourQueryRequest postFavourQueryRequest
     * @returns BaseResponse_Page_PostVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listFavourPostByPageUsingPost(
        postFavourQueryRequest: PostFavourQueryRequest,
    ): CancelablePromise<BaseResponse_Page_PostVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post_favour/list/page',
            body: postFavourQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我收藏的帖子列表
     * @param postQueryRequest postQueryRequest
     * @returns BaseResponse_Page_PostVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listMyFavourPostByPageUsingPost(
        postQueryRequest: PostQueryRequest,
    ): CancelablePromise<BaseResponse_Page_PostVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post_favour/my/list/page',
            body: postQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 点赞 / 取消点赞
     * @param postThumbAddRequest postThumbAddRequest
     * @returns BaseResponse_int_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static doThumbUsingPost(
        postThumbAddRequest: PostThumbAddRequest,
    ): CancelablePromise<BaseResponse_int_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post_thumb/',
            body: postThumbAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 检查是否已点赞
     * @param postId postId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static checkThumbUsingPost(
        postId: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/post_thumb/check/{postId}',
            path: {
                'postId': postId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * addProblemSet
     * @param addRequest addRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addProblemSetUsingPost(
        addRequest: ProblemSetAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/problemSet/add',
            body: addRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * addQuestionToSet
     * @param questionId questionId
     * @param setId setId
     * @param sortOrder sortOrder
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addQuestionToSetUsingPost(
        questionId: number | string,
        setId: number,
        sortOrder: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/problemSet/addQuestion',
            query: {
                'questionId': questionId,
                'setId': setId,
                'sortOrder': sortOrder,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * deleteProblemSet
     * @param id id
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deleteProblemSetUsingPost(
        id: number | string,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/problemSet/delete',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * getProblemSetVO
     * @param id id
     * @returns BaseResponse_ProblemSetVO_ OK
     * @throws ApiError
     */
    public static getProblemSetVoUsingGet(
        id: number | string,
    ): CancelablePromise<BaseResponse_ProblemSetVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/problemSet/get',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * listAllQuestionSetVO
     * @param queryRequest queryRequest
     * @returns BaseResponse_List_ProblemSetVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listAllQuestionSetVoUsingPost(
        queryRequest: ProblemSetQueryRequest,
    ): CancelablePromise<BaseResponse_List_ProblemSetVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/problemSet/list/all/vo',
            body: queryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * listProblemSetVOByPage
     * @param queryRequest queryRequest
     * @returns BaseResponse_Page_ProblemSetVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listProblemSetVoByPageUsingPost(
        queryRequest: ProblemSetQueryRequest,
    ): CancelablePromise<BaseResponse_Page_ProblemSetVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/problemSet/list/page/vo',
            body: queryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * getQuestionListForPractice
     * @param setId setId
     * @returns BaseResponse_List_QuestionVO_ OK
     * @throws ApiError
     */
    public static getQuestionListForPracticeUsingGet(
        setId: number,
    ): CancelablePromise<BaseResponse_List_QuestionVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/problemSet/practice',
            query: {
                'setId': setId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * getUserProgressStat
     * @param setId setId
     * @returns BaseResponse_ProblemSetProgressStat_ OK
     * @throws ApiError
     */
    public static getUserProgressStatUsingGet(
        setId: number,
    ): CancelablePromise<BaseResponse_ProblemSetProgressStat_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/problemSet/progress/stat',
            query: {
                'setId': setId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * removeQuestionFromSet
     * @param questionId questionId
     * @param setId setId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static removeQuestionFromSetUsingPost(
        questionId: number | string,
        setId: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/problemSet/removeQuestion',
            query: {
                'questionId': questionId,
                'setId': setId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * updateProblemSet
     * @param updateRequest updateRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateProblemSetUsingPost(
        updateRequest: ProblemSetUpdateRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/problemSet/update',
            body: updateRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * updateQuestionOrder
     * @param newOrder newOrder
     * @param questionId questionId
     * @param setId setId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateQuestionOrderUsingPost(
        newOrder: number,
        questionId: number | string,
        setId: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/problemSet/updateQuestionOrder',
            query: {
                'newOrder': newOrder,
                'questionId': questionId,
                'setId': setId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 新增题目
     * @param questionAddRequest questionAddRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addQuestionUsingPost(
        questionAddRequest: QuestionAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/add',
            body: questionAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 新增题目评论
     * @param questionCommentAddRequest questionCommentAddRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addQuestionCommentUsingPost(
        questionCommentAddRequest: QuestionCommentAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/addQuestionComment',
            body: questionCommentAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除题目
     * @param deleteRequest deleteRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deleteQuestionUsingPost(
        deleteRequest: DeleteRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/delete',
            body: deleteRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * @deprecated
     * 编辑题目（用户）
     * @param questionEditRequest questionEditRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static editQuestionUsingPost(
        questionEditRequest: QuestionEditRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/edit',
            body: questionEditRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据id获取题目详情
     * @param id id
     * @returns BaseResponse_Question_ OK
     * @throws ApiError
     */
    public static getQuestionByIdUsingGet(
        id?: number | string,
    ): CancelablePromise<BaseResponse_Question_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/question/get',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据id获取题目详情(脱敏)
     * @param id id
     * @returns BaseResponse_QuestionVO_ OK
     * @throws ApiError
     */
    public static getQuestionVoByIdUsingGet(
        id?: number | string,
    ): CancelablePromise<BaseResponse_QuestionVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/question/get/vo',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取所有题目
     * @returns BaseResponse_List_Question_ OK
     * @throws ApiError
     */
    public static getAllUsingGet1(): CancelablePromise<BaseResponse_List_Question_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/question/getAll',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据标题或者题目内容模糊查询
     * @param titleOrContent titleOrContent
     * @returns BaseResponse_List_Question_ OK
     * @throws ApiError
     */
    public static getByTitleOrContentUsingGet2(
        titleOrContent?: string,
    ): CancelablePromise<BaseResponse_List_Question_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/question/getByTitleOrContent',
            query: {
                'titleOrContent': titleOrContent,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取题目答案
     * @param questionId questionId
     * @returns BaseResponse_string_ OK
     * @throws ApiError
     */
    public static getQuestionAnswerUsingGet(
        questionId?: number | string,
    ): CancelablePromise<BaseResponse_string_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/question/getQuestionAnswer',
            query: {
                'questionId': questionId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取题目评论
     * @param questionId questionId
     * @returns BaseResponse_List_QuestionCommentVO_ OK
     * @throws ApiError
     */
    public static getQuestionCommentUsingGet(
        questionId?: number | string,
    ): CancelablePromise<BaseResponse_List_QuestionCommentVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/question/getQuestionComment',
            query: {
                'questionId': questionId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户已经解决的题目
     * @returns BaseResponse_List_QuestionSolve_ OK
     * @throws ApiError
     */
    public static getQuestionSolveUsingGet(): CancelablePromise<BaseResponse_List_QuestionSolve_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/question/getQuestionSolve',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取题目列表（仅管理员）
     * @param questionQueryRequest questionQueryRequest
     * @returns BaseResponse_Page_Question_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listQuestionByPageUsingPost(
        questionQueryRequest: QuestionQueryRequest,
    ): CancelablePromise<BaseResponse_Page_Question_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/list/page',
            body: questionQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取题目列表
     * @param questionQueryRequest questionQueryRequest
     * @returns BaseResponse_Page_QuestionVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listQuestionVoByPageUsingPost(
        questionQueryRequest: QuestionQueryRequest,
    ): CancelablePromise<BaseResponse_Page_QuestionVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/list/page/vo',
            body: questionQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取当前用户题目列表
     * @param questionQueryRequest questionQueryRequest
     * @returns BaseResponse_Page_QuestionVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listMyQuestionVoByPageUsingPost(
        questionQueryRequest: QuestionQueryRequest,
    ): CancelablePromise<BaseResponse_Page_QuestionVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/my/list/page/vo',
            body: questionQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 提交题目
     * @param questionSubmitAddRequest questionSubmitAddRequest
     * @returns BaseResponse OK
     * @returns any Created
     * @throws ApiError
     */
    public static doQuestionSubmitUsingPost(
        questionSubmitAddRequest: QuestionSubmitAddRequest,
    ): CancelablePromise<BaseResponse | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/question_submit/do',
            body: questionSubmitAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取题目提交列表
     * @param questionSubmitQueryRequest questionSubmitQueryRequest
     * @returns BaseResponse_Page_QuestionSubmitVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listQuestionSubmitByPageUsingPost(
        questionSubmitQueryRequest: QuestionSubmitQueryRequest,
    ): CancelablePromise<BaseResponse_Page_QuestionSubmitVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/question_submit/list/page',
            body: questionSubmitQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 运行题目自测
     * @param questionRunRequest questionRunRequest
     * @returns BaseResponse_QuestionRunResultVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static runQuestionSubmitUsingPost(
        questionRunRequest: QuestionRunRequest,
    ): CancelablePromise<BaseResponse_QuestionRunResultVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/question_submit/run',
            body: questionRunRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新题目
     * @param questionUpdateRequest questionUpdateRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateQuestionUsingPost(
        questionUpdateRequest: QuestionUpdateRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/question/update',
            body: questionUpdateRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取比赛积分历史
     * @param contestId contestId
     * @returns BaseResponse_List_UserRatingHistoryVO_ OK
     * @throws ApiError
     */
    public static getContestRatingHistoryUsingGet(
        contestId: number,
    ): CancelablePromise<BaseResponse_List_UserRatingHistoryVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/contest-history/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除比赛积分记录
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @throws ApiError
     */
    public static deleteContestRatingUsingDelete(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/rating/contest/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * 获取用户积分历史
     * @param userId userId
     * @returns BaseResponse_List_UserRatingHistoryVO_ OK
     * @throws ApiError
     */
    public static getRatingHistoryUsingGet(
        userId: number | string,
    ): CancelablePromise<BaseResponse_List_UserRatingHistoryVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/history/{userId}',
            path: {
                'userId': userId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取积分排行榜
     * @param page page
     * @param size size
     * @returns BaseResponse_List_UserRatingVO_ OK
     * @throws ApiError
     */
    public static getRatingLeaderboardUsingGet(
        page: number = 1,
        size: number = 50,
    ): CancelablePromise<BaseResponse_List_UserRatingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/leaderboard',
            query: {
                'page': page,
                'size': size,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我的积分
     * @returns BaseResponse_UserRatingVO_ OK
     * @throws ApiError
     */
    public static getMyRatingUsingGet(): CancelablePromise<BaseResponse_UserRatingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/my',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我的积分历史
     * @returns BaseResponse_List_UserRatingHistoryVO_ OK
     * @throws ApiError
     */
    public static getMyRatingHistoryUsingGet(): CancelablePromise<BaseResponse_List_UserRatingHistoryVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/my-history',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我的积分排名
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getMyRatingRankUsingGet(): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/my-rank',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我最近的积分变化
     * @param limit limit
     * @returns BaseResponse_List_UserRatingHistoryVO_ OK
     * @throws ApiError
     */
    public static getMyRecentRatingChangesUsingGet(
        limit: number = 10,
    ): CancelablePromise<BaseResponse_List_UserRatingHistoryVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/my-recent',
            query: {
                'limit': limit,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取我的积分统计
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getMyRatingStatsUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/my-stats',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户积分排名
     * @param userId userId
     * @returns BaseResponse_int_ OK
     * @throws ApiError
     */
    public static getUserRatingRankUsingGet(
        userId: number | string,
    ): CancelablePromise<BaseResponse_int_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/rank/{userId}',
            path: {
                'userId': userId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 重新计算比赛积分
     * @param contestId contestId
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static recalculateRatingUsingPost(
        contestId: number,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/rating/recalculate/{contestId}',
            path: {
                'contestId': contestId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户最近的积分变化
     * @param userId userId
     * @param limit limit
     * @returns BaseResponse_List_UserRatingHistoryVO_ OK
     * @throws ApiError
     */
    public static getRecentRatingChangesUsingGet(
        userId: number | string,
        limit: number = 10,
    ): CancelablePromise<BaseResponse_List_UserRatingHistoryVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/recent/{userId}',
            path: {
                'userId': userId,
            },
            query: {
                'limit': limit,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取积分统计信息
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getRatingStatsUsingGet(): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/stats',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户积分统计
     * @param userId userId
     * @returns BaseResponse_Map_string_object_ OK
     * @throws ApiError
     */
    public static getUserRatingStatsUsingGet(
        userId: number | string,
    ): CancelablePromise<BaseResponse_Map_string_object_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/user-stats/{userId}',
            path: {
                'userId': userId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取用户积分
     * @param userId userId
     * @returns BaseResponse_UserRatingVO_ OK
     * @throws ApiError
     */
    public static getUserRatingUsingGet(
        userId: number | string,
    ): CancelablePromise<BaseResponse_UserRatingVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/rating/user/{userId}',
            path: {
                'userId': userId,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 创建用户 (仅管理员)
     * @param userAddRequest userAddRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static addUserUsingPost(
        userAddRequest: UserAddRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/add',
            body: userAddRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 删除用户 (仅管理员)
     * @param deleteRequest deleteRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static deleteUserUsingPost(
        deleteRequest: DeleteRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/delete',
            body: deleteRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 忘记密码
     * @param userForgetPasswordRequest userForgetPasswordRequest
     * @returns BaseResponse_string_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static forgetPasswordUsingPost(
        userForgetPasswordRequest: UserForgetPasswordRequest,
    ): CancelablePromise<BaseResponse_string_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/forgetPassword',
            body: userForgetPasswordRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据 id 获取用户(仅管理员)
     * @param id id
     * @returns BaseResponse_User_ OK
     * @throws ApiError
     */
    public static getUserByIdUsingGet(
        id?: number | string,
    ): CancelablePromise<BaseResponse_User_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/user/get',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取当前登录用户
     * @returns BaseResponse_LoginUserVO_ OK
     * @throws ApiError
     */
    public static getLoginUserUsingGet(): CancelablePromise<BaseResponse_LoginUserVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/user/get/login',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 根据 id 获取用户(脱敏)
     * @param id id
     * @returns BaseResponse_UserVO_ OK
     * @throws ApiError
     */
    public static getUserVoByIdUsingGet(
        id?: number | string,
    ): CancelablePromise<BaseResponse_UserVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/user/get/vo',
            query: {
                'id': id,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 获取个人数据
     * @returns BaseResponse_PersonalDataVO_ OK
     * @throws ApiError
     */
    public static getPersonalDataUsingGet(): CancelablePromise<BaseResponse_PersonalDataVO_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/user/getPersonalData',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取用户列表(仅管理员)
     * @param userQueryRequest userQueryRequest
     * @returns BaseResponse_Page_User_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listUserByPageUsingPost(
        userQueryRequest: UserQueryRequest,
    ): CancelablePromise<BaseResponse_Page_User_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/list/page',
            body: userQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 分页获取用户列表(脱敏)
     * @param userQueryRequest userQueryRequest
     * @returns BaseResponse_Page_UserVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static listUserVoByPageUsingPost(
        userQueryRequest: UserQueryRequest,
    ): CancelablePromise<BaseResponse_Page_UserVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/list/page/vo',
            body: userQueryRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 用户登录
     * @param userLoginRequest userLoginRequest
     * @returns BaseResponse_LoginUserVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static userLoginUsingPost(
        userLoginRequest: UserLoginRequest,
    ): CancelablePromise<BaseResponse_LoginUserVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/login',
            body: userLoginRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 邮箱登录
     * @param mailRequest mailRequest
     * @returns BaseResponse_LoginUserVO_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static loginByMailUsingPost(
        mailRequest: UserLoginByMailRequest,
    ): CancelablePromise<BaseResponse_LoginUserVO_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/loginByMail',
            body: mailRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 用户注销
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static userLogoutUsingPost(): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/logout',
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 用户注册
     * @param userRegisterRequest userRegisterRequest
     * @returns BaseResponse_long_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static userRegisterUsingPost(
        userRegisterRequest: UserRegisterRequest,
    ): CancelablePromise<BaseResponse_long_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/register',
            body: userRegisterRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 发送邮箱验证码
     * @param mail mail
     * @returns BaseResponse_string_ OK
     * @throws ApiError
     */
    public static sendMailCodeUsingGet(
        mail: string,
        purpose: 'login' | 'register' | 'reset' = 'login',
    ): CancelablePromise<BaseResponse_string_> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/user/sendMailCode',
            query: {
                'mail': mail,
                'purpose': purpose,
            },
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新用户 (仅管理员)
     * @param userUpdateRequest userUpdateRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateUserUsingPost(
        userUpdateRequest: UserUpdateRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/update',
            body: userUpdateRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * 更新个人信息
     * @param userUpdateMyRequest userUpdateMyRequest
     * @returns BaseResponse_boolean_ OK
     * @returns any Created
     * @throws ApiError
     */
    public static updateMyUserUsingPost(
        userUpdateMyRequest: UserUpdateMyRequest,
    ): CancelablePromise<BaseResponse_boolean_ | any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/user/update/my',
            body: userUpdateMyRequest,
            errors: {
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
}
