FROM public.ecr.aws/lambda/nodejs:22

COPY services/notification-lambda/handler.js ${LAMBDA_TASK_ROOT}/handler.js

CMD ["handler.handler"]
