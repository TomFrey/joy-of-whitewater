<?php
require __DIR__ .'/../vendor/autoload.php';


class Bild
{
	private $id;
	private $pfad;
	private $titleTag;
	private $altTag;
    private $text;

	public function __construct($id = false)
	{
		if ($id) {
			$statement = DB::get()->prepare(
				"select b.* from bild b" .
				" where b.id = :id"
			);

			$statement->execute([
				':id' => $id
			]);

			$bildTable = $statement->fetch(PDO::FETCH_ASSOC);

			$this->setId($bildTable['id']);
			$this->setPfad($bildTable['pfad']);
			$this->setTitleTag($bildTable['title_tag']);
			$this->setAltTag($bildTable['alt_tag']);
            $this->setText($bildTable['text']);
		}
	}


	public function getId()
	{
		return $this->id;
	}

	public function setId($id)
	{
		$this->id = $id;
	}


	public function getPfad()
	{
		return $this->pfad;
	}

	public function setPfad($pfad)
	{
		$this->pfad = $pfad;
	}


	public function getTitleTag()
	{
		return $this->titleTag;
	}

	public function setTitleTag($titleTag)
	{
		$this->titleTag = $titleTag;
	}


	public function getAltTag()
	{
		return $this->altTag;
	}

	public function setAltTag($altTag)
	{
		$this->altTag = $altTag;
	}


    public function getText()
	{
		return $this->text;
	}

	public function setText($text)
	{
		$this->text = $text;
	}
}
