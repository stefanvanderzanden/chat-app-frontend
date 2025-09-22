## Build image with

docker build -f _docker/Dockerfile 
--build-arg VITE_API_URL_OVERRIDE=<API ENDPOINT> 
--build-arg VITE_WS_URL_OVERRIDE=<WEBSOCKET ENDPOINT> -t <NAME>:<VERSION> .

