exports.upload_file = (req, res) => {
    try {
        const file = req.file || req.files;
        res.status(200).send(file);
    } catch (error) {
        console.log('Error occured while updaloading file: ', error);
        res.status(500).send("Internal Server Error");
    }
}