import assert from 'node:assert/strict';
import SwaggerParser from '@apidevtools/swagger-parser';

const definitions = new Map([
  ['docs/api/api-gateway.yaml', new Map([
    ['/api/health', ['get']],
    ['/api/auth/login', ['post']],
    ['/api/projects', ['get', 'post']],
    ['/api/projects/{id}', ['get', 'patch']],
    ['/api/projects/{id}/tasks', ['post']],
    ['/api/projects/{id}/tasks/{taskId}', ['patch']],
    ['/api/notifications', ['get']],
  ])],
  ['docs/api/identity-api.yaml', new Map([
    ['/health', ['get']],
    ['/auth/login', ['post']],
  ])],
  ['docs/api/project-api.yaml', new Map([
    ['/health', ['get']],
    ['/projects', ['get', 'post']],
    ['/projects/{id}', ['get', 'patch']],
    ['/projects/{id}/tasks', ['post']],
    ['/projects/{id}/tasks/{taskId}', ['patch']],
  ])],
  ['docs/api/notification-api.yaml', new Map([
    ['/health', ['get']],
    ['/notifications', ['get']],
  ])],
]);

for (const [file, expected] of definitions) {
  const api = await SwaggerParser.validate(file);
  assert.equal(api.openapi, '3.1.0', `${file} must use OpenAPI 3.1.0`);
  assert.ok(api.info.title && api.info.version, `${file} must have title and version`);

  const actual = new Map(Object.entries(api.paths).map(([path, item]) => [
    path,
    Object.keys(item).filter((method) => ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'].includes(method)),
  ]));
  assert.deepEqual([...actual.entries()].sort(), [...expected.entries()].sort(), `${file} routes must match the implemented route inventory`);

  for (const [path, pathItem] of Object.entries(api.paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!['get', 'post', 'put', 'patch', 'delete', 'options', 'head'].includes(method)) continue;
      assert.ok(operation.operationId, `${file} ${method.toUpperCase()} ${path} needs operationId`);
      assert.ok(operation.tags?.length, `${file} ${method.toUpperCase()} ${path} needs a tag`);
      assert.ok(Object.keys(operation.responses ?? {}).length, `${file} ${method.toUpperCase()} ${path} needs responses`);
    }
  }

  process.stdout.write(`valid OpenAPI 3.1 contract: ${file}\n`);
}
