import http from 'http';

export class HttpServer {

    private server?: http.Server;

    constructor(
        private port: number,
        private trigger: (cameraName: string) => Promise<void>
    ) {
    }


    start() {

        this.server = http.createServer(async (req, res) => {


            if (req.method === 'POST') {


                const cameraName =
                    decodeURIComponent(
                        req.url?.substring(1) || ''
                    );


                if (!cameraName) {

                    res.writeHead(400);

                    res.end(JSON.stringify({
                        success:false,
                        error:'Camera name missing'
                    }));

                    return;
                }


                console.log(
                    'YOLO PIR request:',
                    cameraName
                );


                try {

                    await this.trigger(cameraName);


                    res.writeHead(200, {
                        'Content-Type':'application/json'
                    });


                    res.end(JSON.stringify({
                        success:true,
                        camera:cameraName
                    }));

                }
                catch(e) {

                    console.error(
                        'YOLO PIR failed:',
                        e
                    );


                    res.writeHead(500);

                    res.end(JSON.stringify({
                        success:false,
                        error:String(e)
                    }));

                }


                return;
            }


            res.writeHead(404);

            res.end();

        });



        this.server.listen(
            this.port,
            () => {

                console.log(
                    `HTTP server listening on ${this.port}`
                );

            }
        );
    }
}
