--- 
title: group_root_storage_statistics
hide_title: false
hide_table_of_contents: false
keywords:
  - group_root_storage_statistics
  - groups
  - gitlab
  - infrastructure-as-code
  - configuration-as-data
  - cloud inventory
description: "Query, deploy and manage the group_root_storage_statistics resource in the gitlab groups service using SQL"
custom_edit_url: null
image: /img/stackql-gitlab-provider-featured-image.png
---

import CopyableCode from '@site/src/components/CopyableCode/CopyableCode';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Gets or lists a <code>group_root_storage_statistics</code> resource.

## Overview
<table><tbody>
<tr><td><b>Name</b></td><td><CopyableCode code="group_root_storage_statistics" /></td></tr>
<tr><td><b>Type</b></td><td>Resource</td></tr>
<tr><td><b>Id</b></td><td><CopyableCode code="gitlab.groups.group_root_storage_statistics" /></td></tr>
</tbody></table>

## Fields

The following fields are returned by `SELECT` queries:

<Tabs
    defaultValue="get"
    values={[
        { label: 'get', value: 'get' }
    ]}
>
<TabItem value="get">

GraphQL response envelope

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Datatype</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr>
    <td><CopyableCode code="build_artifacts_size" /></td>
    <td><code>number</code></td>
    <td>CI artifacts size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="container_registry_size" /></td>
    <td><code>number</code></td>
    <td>Container registry size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="container_registry_size_is_estimated" /></td>
    <td><code>boolean</code></td>
    <td>Indicates whether the deduplicated container registry size for the namespace is an estimated value or not.</td>
</tr>
<tr>
    <td><CopyableCode code="dependency_proxy_size" /></td>
    <td><code>number</code></td>
    <td>Dependency Proxy sizes in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="lfs_objects_size" /></td>
    <td><code>number</code></td>
    <td>LFS objects size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="packages_size" /></td>
    <td><code>number</code></td>
    <td>Packages size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="pipeline_artifacts_size" /></td>
    <td><code>number</code></td>
    <td>CI pipeline artifacts size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="repository_size" /></td>
    <td><code>number</code></td>
    <td>Git repository size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="snippets_size" /></td>
    <td><code>number</code></td>
    <td>Snippets size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="storage_size" /></td>
    <td><code>number</code></td>
    <td>Total storage in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="uploads_size" /></td>
    <td><code>number</code></td>
    <td>Uploads size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="wiki_size" /></td>
    <td><code>number</code></td>
    <td>Wiki size in bytes.</td>
</tr>
</tbody>
</table>
</TabItem>
</Tabs>

## Methods

The following methods are available for this resource:

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Accessible by</th>
    <th>Required Params</th>
    <th>Optional Params</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr>
    <td><a href="#get"><CopyableCode code="get" /></a></td>
    <td><CopyableCode code="select" /></td>
    <td><a href="#parameter-full_path"><code>full_path</code></a>, <a href="#parameter-host"><code>host</code></a></td>
    <td></td>
    <td>Aggregated storage statistics of the namespace. Only available for root namespaces. Generated from the GitLab GraphQL schema field Group.rootStorageStatistics (RootStorageStatistics).</td>
</tr>
</tbody>
</table>

## Parameters

Parameters can be passed in the `WHERE` clause of a query. Check the [Methods](#methods) section to see which parameters are required or optional for each operation.

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Datatype</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr id="parameter-full_path">
    <td><CopyableCode code="full_path" /></td>
    <td><code>string</code></td>
    <td>Full path of the group, for example gitlab-org</td>
</tr>
<tr id="parameter-host">
    <td><CopyableCode code="host" /></td>
    <td><code>string</code></td>
    <td>GitLab host, with an optional port (default gitlab.com). Resolved from the GITLAB_HOST environment variable when it is set (x-stackQL-envVar), otherwise gitlab.com (the x-stackQL-envVarSelector default); a WHERE host value always takes precedence. Self-managed instances: the provider is generated from the gitlab.com schema, so older instances may reject fields they do not serve. (default: gitlab.com, x-stackQL-envVar: GITLAB_HOST, x-stackQL-envVarSelector: &#123;"default":"gitlab.com","values":&#123;"gitlab.com":"gitlab.com"&#125;&#125;)</td>
</tr>
</tbody>
</table>

## `SELECT` examples

<Tabs
    defaultValue="get"
    values={[
        { label: 'get', value: 'get' }
    ]}
>
<TabItem value="get">

Aggregated storage statistics of the namespace. Only available for root namespaces. Generated from the GitLab GraphQL schema field Group.rootStorageStatistics (RootStorageStatistics).

```sql
SELECT
build_artifacts_size,
container_registry_size,
container_registry_size_is_estimated,
dependency_proxy_size,
lfs_objects_size,
packages_size,
pipeline_artifacts_size,
repository_size,
snippets_size,
storage_size,
uploads_size,
wiki_size
FROM gitlab.groups.group_root_storage_statistics
WHERE full_path = '{{ full_path }}' -- required
AND host = '{{ host }}' -- optional (defaults to gitlab.com; or set GITLAB_HOST)
;
```
</TabItem>
</Tabs>
