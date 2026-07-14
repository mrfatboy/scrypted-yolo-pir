import sdk, {
    ScryptedDeviceBase,
    ScryptedPlugin,
    Settings,
    Setting,
    ScryptedInterface,
} from "@scrypted/sdk";

import { HttpServer } from "./http";


export default class YoloPirPlugin extends ScryptedDeviceBase implements ScryptedPlugin, Settings {


    httpServer: HttpServer;


    yoloUrl = "http://localhost:8000/detect";



    constructor(nativeId?: string) {

        super(nativeId);


        console.log(
            "YOLO PIR Plugin initialized"
        );


        this.httpServer = new HttpServer(
            8099,
            async (cameraName: string) => {
                await this.trigger(cameraName);
            }
        );


        this.httpServer.start();

    }





    async getPluginJson() {

        return {

            name:
                "YOLO PIR Plugin",

            description:
                "YOLO PIR camera detection plugin"

        };

    }





    getSettingValue(key:string, defaultValue:string|number) {

        const value =
            this.storage.getItem(key);


        if(value === undefined || value === null)
            return defaultValue;


        return value;

    }





    async getSettings(): Promise<Setting[]> {


        return [

            {
                key:"pushoverToken",
                title:"Pushover Token",
                type:"password",
                value:this.getSettingValue(
                    "pushoverToken",
                    ""
                )
            },

            {
                key:"pushoverUser",
                title:"Pushover User Key",
                type:"password",
                value:this.getSettingValue(
                    "pushoverUser",
                    ""
                )
            },



            {
                key:"personTitle",
                title:"Person Title",
                type:"string",
                value:this.getSettingValue(
                    "personTitle",
                    "Person Detected"
                )
            },

            {
                key:"personMessage",
                title:"Person Message",
                type:"string",
                value:this.getSettingValue(
                    "personMessage",
                    "A person was detected"
                )
            },

            {
                key:"personSound",
                title:"Person Sound",
                type:"string",
                value:this.getSettingValue(
                    "personSound",
                    "siren"
                )
            },

            {
                key:"personPriority",
                title:"Person Priority",
                type:"number",
                value:Number(
                    this.getSettingValue(
                        "personPriority",
                        1
                    )
                )
            },



            {
                key:"vehicleTitle",
                title:"Vehicle Title",
                type:"string",
                value:this.getSettingValue(
                    "vehicleTitle",
                    "Vehicle Detected"
                )
            },

            {
                key:"vehicleMessage",
                title:"Vehicle Message",
                type:"string",
                value:this.getSettingValue(
                    "vehicleMessage",
                    "A vehicle was detected"
                )
            },

            {
                key:"vehicleSound",
                title:"Vehicle Sound",
                type:"string",
                value:this.getSettingValue(
                    "vehicleSound",
                    "siren"
                )
            },

            {
                key:"vehiclePriority",
                title:"Vehicle Priority",
                type:"number",
                value:Number(
                    this.getSettingValue(
                        "vehiclePriority",
                        0
                    )
                )
            },



            {
                key:"animalTitle",
                title:"Animal Title",
                type:"string",
                value:this.getSettingValue(
                    "animalTitle",
                    "Animal Detected"
                )
            },

            {
                key:"animalMessage",
                title:"Animal Message",
                type:"string",
                value:this.getSettingValue(
                    "animalMessage",
                    "An animal was detected"
                )
            },

            {
                key:"animalSound",
                title:"Animal Sound",
                type:"string",
                value:this.getSettingValue(
                    "animalSound",
                    "siren"
                )
            },

            {
                key:"animalPriority",
                title:"Animal Priority",
                type:"number",
                value:Number(
                    this.getSettingValue(
                        "animalPriority",
                        0
                    )
                )
            },



            {
                key:"unknownTitle",
                title:"Unknown Object Title",
                type:"string",
                value:this.getSettingValue(
                    "unknownTitle",
                    "Unidentified Object Detected"
                )
            },

            {
                key:"unknownMessage",
                title:"Unknown Object Message",
                type:"string",
                value:this.getSettingValue(
                    "unknownMessage",
                    "An unidentified object was detected"
                )
            },

            {
                key:"unknownSound",
                title:"Unknown Object Sound",
                type:"string",
                value:this.getSettingValue(
                    "unknownSound",
                    "siren"
                )
            },

            {
                key:"unknownPriority",
                title:"Unknown Object Priority",
                type:"number",
                value:Number(
                    this.getSettingValue(
                        "unknownPriority",
                        1
                    )
                )
            }

        ] as Setting[];

    }





async putSetting(
    key: string,
    value: any
) {

    await this.storage.setItem(
        key,
        String(value)
    );


    console.log(
        "Setting saved:",
        key,
        value
    );


    // Notify Scrypted that settings changed
    this.onDeviceEvent(
        "Settings",
        undefined
    );

}





    async detect(buffer:Buffer) {


        console.log(
            "Sending image to YOLO server..."
        );


        const form =
            new FormData();


        const blob =
            new Blob(
                [
                    new Uint8Array(buffer)
                ],
                {
                    type:"image/jpeg"
                }
            );


        form.append(
            "image",
            blob,
            "snapshot.jpg"
        );


        const response =
            await fetch(
                this.yoloUrl,
                {
                    method:"POST",
                    body:form
                }
            );


        if(!response.ok)
            throw new Error(
                `YOLO HTTP ${response.status}`
            );


        return await response.json();

    }
    
        async sendPushover(
        title:string,
        message:string,
        sound:string,
        priority:number
    ) {


        const token =
            this.storage.getItem(
                "pushoverToken"
            );


        const user =
            this.storage.getItem(
                "pushoverUser"
            );


        if(!token || !user) {

            console.log(
                "Pushover not configured"
            );

            return;

        }



        const body =
            new URLSearchParams({

                token,

                user,

                title,

                message,

                sound,

                priority:
                    String(priority)

            });



        const response =
            await fetch(
                "https://api.pushover.net/1/messages.json",
                {

                    method:"POST",

                    headers:{
                        "Content-Type":
                            "application/x-www-form-urlencoded"
                    },

                    body

                }
            );



        if(!response.ok) {

            console.error(
                "Pushover error:",
                await response.text()
            );

        }

    }







    async notify(result:any) {


        const detections =
            result.detections || [];



        let category =
            "unknown";



        for(const d of detections) {


            const name =
                String(d.class)
                .toLowerCase();



            if(name === "person") {

                category = "person";
                break;

            }



            if(
                [
                    "car",
                    "truck",
                    "bus",
                    "motorcycle",
                    "bicycle"
                ].includes(name)
            ) {

                category = "vehicle";
                break;

            }



            if(
                [
                    "dog",
                    "cat",
                    "bird",
                    "horse",
                    "sheep",
                    "cow"
                ].includes(name)
            ) {

                category = "animal";
                break;

            }

        }



        switch(category) {


            case "person":


                await this.sendPushover(

                    String(
                        this.storage.getItem(
                            "personTitle"
                        ) ||
                        "Person Detected"
                    ),

                    String(
                        this.storage.getItem(
                            "personMessage"
                        ) ||
                        "A person was detected"
                    ),

                    String(
                        this.storage.getItem(
                            "personSound"
                        ) ||
                        "siren"
                    ),

                    Number(
                        this.storage.getItem(
                            "personPriority"
                        ) ||
                        1
                    )

                );

                break;





            case "vehicle":


                await this.sendPushover(

                    String(
                        this.storage.getItem(
                            "vehicleTitle"
                        ) ||
                        "Vehicle Detected"
                    ),

                    String(
                        this.storage.getItem(
                            "vehicleMessage"
                        ) ||
                        "A vehicle was detected"
                    ),

                    String(
                        this.storage.getItem(
                            "vehicleSound"
                        ) ||
                        "siren"
                    ),

                    Number(
                        this.storage.getItem(
                            "vehiclePriority"
                        ) ||
                        0
                    )

                );

                break;






            case "animal":


                await this.sendPushover(

                    String(
                        this.storage.getItem(
                            "animalTitle"
                        ) ||
                        "Animal Detected"
                    ),

                    String(
                        this.storage.getItem(
                            "animalMessage"
                        ) ||
                        "An animal was detected"
                    ),

                    String(
                        this.storage.getItem(
                            "animalSound"
                        ) ||
                        "siren"
                    ),

                    Number(
                        this.storage.getItem(
                            "animalPriority"
                        ) ||
                        0
                    )

                );

                break;







            default:


                await this.sendPushover(

                    String(
                        this.storage.getItem(
                            "unknownTitle"
                        ) ||
                        "Unidentified Object Detected"
                    ),

                    String(
                        this.storage.getItem(
                            "unknownMessage"
                        ) ||
                        "An unidentified object was detected"
                    ),

                    String(
                        this.storage.getItem(
                            "unknownSound"
                        ) ||
                        "siren"
                    ),

                    Number(
                        this.storage.getItem(
                            "unknownPriority"
                        ) ||
                        1
                    )

                );

        }

    }









    async trigger(
        cameraName:string
    ) {


        console.log(
            "YOLO PIR request:",
            cameraName
        );



        const state =
            sdk.systemManager.getSystemState();



        for(
            const id of Object.keys(state)
        ) {


            let device:any;


            try {

                device =
                    sdk.systemManager.getDeviceById(id);

            }

            catch {

                continue;

            }



            if(

                device?.name === cameraName &&

                device.interfaces?.includes(
                    ScryptedInterface.Camera
                )

            ) {


                console.log(
                    "FOUND CAMERA:",
                    device.id,
                    device.name
                );



                const media =
                    await device.takePicture();



                const jpeg =
                    await sdk.mediaManager
                    .convertMediaObjectToBuffer(
                        media,
                        "image/jpeg"
                    );



                console.log(
                    "JPEG size:",
                    jpeg.length
                );



                const result =
                    await this.detect(
                        jpeg
                    );



                console.log(
                    "YOLO RESULT:",
                    JSON.stringify(result)
                );



                await this.notify(
                    result
                );


                return;

            }

        }



        console.log(
            "Camera not found:",
            cameraName
        );

    }

}
